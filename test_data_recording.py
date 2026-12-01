"""
test_data_recording.py

Verifies plugin-circle-probe.js's random-selection and data-recording
logic by running the REAL, unmodified plugin file many times in a
headless browser (not a reimplementation of its logic), clicking through
each trial, and checking the recorded rows for:

  1. target_agent selection spread across all agents in the clip
     (should NOT always be the same one or two agents)
  2. every row's internal consistency -- target_true_label matches what
     the stimulus itself says that agent's true goal/identity is, and
     correct matches (selected_label == target_true_label)
  3. Social's options_shown stays in the exact same fixed order every
     single trial (by design)
  4. Non-social's options_shown only ever contains colors that are
     genuinely agents in that specific clip (never a color from outside it)
  5. Non-social's on-screen order actually varies trial to trial (real
     shuffling, not a fixed or broken order)

Usage
-----
    python3 test_data_recording.py path/to/plugin-circle-probe.js path/to/some_stimulus.json
    python3 test_data_recording.py path/to/plugin-circle-probe.js path/to/some_stimulus.json --trials 40

Setup (one-time)
----------------
    pip3 install playwright
    playwright install chromium

What this does NOT need
------------------------
It does NOT load the real jsPsych core library (no internet access
required) -- it builds a minimal stand-in that implements only the 4
jsPsych methods the plugin actually calls (data.write, finishTrial,
randomization.shuffle, randomization.sampleWithoutReplacement), confirmed
by grepping the plugin source for every "this.jsPsych." call. Everything
else in the test is the real plugin-circle-probe.js file, byte for byte,
with real (non-mocked) Math.random()-based shuffling.
"""

import argparse
import json
import re
import subprocess
import sys
from collections import Counter

from playwright.sync_api import sync_playwright


def load_stimulus_text(stimulus_path):
    """
    Returns (raw_json_text, parsed_dict) for a stimulus, whether it's a
    plain .json file or one of this project's "var someName = {...};"
    .js files (scripts/stimuli-experimental-*.js and friends). For a .js
    file, this uses Node (must be on PATH) to actually execute it and
    serialize the resulting variable, rather than attempting to hand-parse
    JavaScript object-literal syntax (unquoted keys, trailing commas,
    etc.) -- the same approach already used elsewhere in this project to
    pull a stimulus out of its .js wrapper.
    """
    with open(stimulus_path) as f:
        raw = f.read()

    stripped = raw.strip()
    if stripped.startswith("{"):
        return raw, json.loads(raw)

    match = re.search(r"var\s+(\w+)\s*=", raw)
    if not match:
        raise ValueError(
            f"'{stimulus_path}' doesn't look like a plain JSON file (doesn't start with '{{') "
            f"and doesn't look like one of this project's 'var someName = {{...}};' files either "
            f"(no 'var someName =' found). Open it and check its format."
        )
    var_name = match.group(1)

    try:
        result = subprocess.run(
            ["node", "-e", f"{raw}\nconsole.log(JSON.stringify({var_name}));"],
            capture_output=True, text=True, timeout=10,
        )
    except FileNotFoundError:
        raise RuntimeError(
            "This stimulus file is a .js file (not plain JSON), and converting it needs "
            "Node.js, but 'node' isn't on your PATH. Install Node (https://nodejs.org), "
            "or ask Claude to export this one stimulus as a plain .json file instead."
        )
    if result.returncode != 0:
        raise RuntimeError(f"Node couldn't evaluate '{stimulus_path}':\n{result.stderr}")

    json_text = result.stdout.strip()
    return json_text, json.loads(json_text)


def build_test_html(plugin_src, stim_json_text, trials):
    return f"""<!doctype html>
<html><head><meta charset="UTF-8"></head><body>
<div id="jspsych-target"></div>
<script>
var jsPsychModule = {{ ParameterType: {{BOOL:"bool",STRING:"string",INT:"int",FLOAT:"float",OBJECT:"object",COMPLEX:"complex"}} }};
</script>
<script>
{plugin_src}
</script>
<script>
var stim = {stim_json_text};
var goalOptions = {{harm_other:"Harm Another", seek_help:"Seek Help", preserve_other:"Give Help"}};
window.__rows = [];

function runOneTrial(condition, clickIndex) {{
  return new Promise(function(resolve) {{
    var stubJsPsych = {{
      data: {{ write: function(row){{ window.__rows.push(Object.assign({{}}, row)); }} }},
      finishTrial: function(data){{ window.__rows.push(Object.assign({{}}, data)); resolve(); }},
      randomization: {{
        shuffle: function(arr){{
          var a = arr.slice();
          for (var i=a.length-1;i>0;i--){{ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; }}
          return a;
        }},
        sampleWithoutReplacement: function(arr, n){{
          var a = arr.slice();
          for (var i=a.length-1;i>0;i--){{ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; }}
          return a.slice(0, n);
        }}
      }}
    }};
    var target = document.getElementById("jspsych-target");
    target.innerHTML = "";
    var plugin = new circleProbe(stubJsPsych);
    plugin.trial(target, {{
      stimulus: stim, condition: condition, goal_options: goalOptions,
      probe_count: 1, tutorial_mode: "none", allow_skip_animation: true
    }});
    // skip the animation immediately, then click one of the resulting
    // answer buttons shortly after (cycling through button positions
    // across trials, not just always the first one)
    setTimeout(function(){{
      var skipBtn = target.querySelector(".cp-skip-btn");
      if (skipBtn) skipBtn.click();
      setTimeout(function(){{
        var btns = target.querySelectorAll(".cp-option-btn, .cp-color-btn");
        var idx = clickIndex % btns.length;
        if (btns[idx]) btns[idx].click();
      }}, 60);
    }}, 30);
  }});
}}

async function runAll() {{
  for (var i=0;i<{trials};i++){{ await runOneTrial("social", i); }}
  for (var i=0;i<{trials};i++){{ await runOneTrial("non_social", i); }}
  window.__done = true;
}}
runAll();
</script>
</body></html>"""


def run_browser(html_path):
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"file://{html_path}")
        page.wait_for_function("window.__done === true", timeout=30000)
        rows = page.evaluate("window.__rows")
        browser.close()
    return rows, errors


def analyze(rows, stim):
    print(f"\n收集到 {len(rows)} 行数据\n")
    social_rows = [r for r in rows if r["condition"] == "social"]
    nonsocial_rows = [r for r in rows if r["condition"] == "non_social"]

    print("=== 检查1: target_agent 分布(应该大致均匀,不该总是同一个) ===")
    print("social:    ", dict(Counter(r["target_agent"] for r in social_rows)))
    print("non_social:", dict(Counter(r["target_agent"] for r in nonsocial_rows)))

    print("\n=== 检查2: 单行自洽性(target_true_label 对不对, correct 算得对不对) ===")
    bad = []
    for r in rows:
        true_goal = stim["agents"][r["target_agent"]]["goal"]
        expected_true_label = true_goal if r["condition"] == "social" else r["target_agent"]
        if r["target_true_label"] != expected_true_label:
            bad.append(("target_true_label不对", r))
        expected_correct = 1 if r["selected_label"] == r["target_true_label"] else 0
        if r["correct"] != expected_correct:
            bad.append(("correct字段不对", r))
    print("不一致的行数:", len(bad), " (应该是 0)")
    for tag, r in bad[:5]:
        print(" ", tag, r)

    print("\n=== 检查3: Social的options_shown顺序(应该每次完全一样) ===")
    orders = set(tuple(r["options_shown"]) for r in social_rows)
    print("出现过的不同顺序数量:", len(orders), " (应该是 1)")
    for o in orders:
        print(" ", o)

    print("\n=== 检查4: Non-social的options_shown是否都来自同一个clip里真实存在的agent ===")
    # accepts EITHER the human-readable color_name ("Sky Blue") or the raw
    # agent-key ("sky_blue") -- options_shown's exact format has changed at
    # least once during this project, so check against both to avoid a
    # false alarm if your local plugin file is a different version than
    # whichever one this check was last tuned against
    valid_labels = set(a["color_name"] for a in stim["agents"].values())
    valid_keys = set(stim["agents"].keys())
    bad4 = [
        r for r in nonsocial_rows
        if not (set(r["options_shown"]).issubset(valid_labels) or set(r["options_shown"]).issubset(valid_keys))
        or len(set(r["options_shown"])) != 3
    ]
    print("不合法的行数:", len(bad4), " (应该是 0)")
    if nonsocial_rows:
        sample = nonsocial_rows[0]["options_shown"]
        fmt = "人话 (color_name)" if set(sample).issubset(valid_labels) and not set(sample).issubset(valid_keys) else \
              "原始代号 (agent key)" if set(sample).issubset(valid_keys) else "无法判断"
        print(f"   (这次看到的格式是: {fmt} -- {sample})")

    print("\n=== 检查5: Non-social的options_shown顺序是否真的在变 ===")
    ns_orders = set(tuple(r["options_shown"]) for r in nonsocial_rows)
    print("出现过的不同顺序数量:", len(ns_orders),
          " (数值越大越好——如果一直是1,说明没有真的在随机排序)")


def main():
    parser = argparse.ArgumentParser(
        description="用真实的 plugin-circle-probe.js 连续跑很多次 trial,"
                    "验证随机选择 agent / 随机排序选项 / 数据记录是否正确。"
    )
    parser.add_argument("plugin_path", help="plugin-circle-probe.js 的路径")
    parser.add_argument("stimulus_path", help="一个 stimulus JSON 文件的路径")
    parser.add_argument("--trials", type=int, default=24,
                        help="social 和 non_social 各跑多少次(默认 24)")
    args = parser.parse_args()

    with open(args.plugin_path) as f:
        plugin_src = f.read()
    try:
        stim_json_text, stim = load_stimulus_text(args.stimulus_path)
    except (ValueError, RuntimeError) as e:
        print(f"没能读取 stimulus 文件: {e}", file=sys.stderr)
        sys.exit(1)

    html = build_test_html(plugin_src, stim_json_text, args.trials)
    html_path = "/tmp/_test_data_recording.html"
    with open(html_path, "w") as f:
        f.write(html)

    print(f"正在用无头浏览器跑 {args.trials * 2} 次 trial(social {args.trials} 次 + non_social {args.trials} 次)...")
    rows, errors = run_browser(html_path)

    if errors:
        print("\n页面 JS 报错了,先看这个:")
        for e in errors:
            print(" ", e)
        return

    analyze(rows, stim)


if __name__ == "__main__":
    main()
