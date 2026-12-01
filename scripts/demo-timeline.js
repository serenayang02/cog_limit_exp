/**
 * demo-timeline.js
 *
 * PROTOTYPE test harness — NOT the final experiment timeline.
 *
 * Purpose: exercise plugin-circle-probe.js end-to-end (instructions ->
 * tutorial with gating/feedback -> experimental trials -> a results view)
 * using the single 3-agent demo clip, so the interaction mechanics
 * (playback, freeze frame, probe cycling, RT/data recording, tutorial
 * gating) can be clicked through and sanity-checked before more stimuli
 * or the full consent-to-debrief pipeline are built out.
 *
 * All participant-facing text below is PLACEHOLDER copy — see the
 * companion "Instructions placeholder copy" doc for the same text in one
 * place, ready to be edited and pasted back in here.
 */

/* Default wording for the Social task's 3 goal categories. Order here IS
 * the fixed on-screen left-to-right button order. This used to live in
 * the old scripts/stimuli-demo.js (removed when stimuli moved into
 * scripts/stimuli/); kept here now since it's shared UI config, not
 * stimulus data. (Duplicated in exp-timeline.js since the two files are
 * never loaded on the same page — if that changes, move this into one
 * shared file both can load instead.) */
var demoGoalOptions = {
  seek_help: "Seek Help",
  harm_another: "Harm Another",
  heal: "Heal"
};

var jsPsych = initJsPsych({
  on_finish: function () {
    console.log("Prototype run finished.");
  }
});

// [DEBUG-SKIP] unlike exp-timeline.js (the real pipeline, where the skip
// button only appears with ?debug in the URL so a real participant never
// sees it), this file IS the testing tool, so the skip button is just
// always on below (allow_skip_animation: true) \u2014 no ?debug needed here.
// Delete this whole feature before go-live: grep -rn "DEBUG-SKIP" scripts/

// Minimal CSV export for a plain array of row objects (not a jsPsych
// DataCollection \u2014 that class exists inside jspsych.js but isn't
// exported, so its own .localSave() isn't reachable from here). Builds
// the union of every row's keys as the header, so rows with slightly
// different shapes (e.g. a stimulus_id that only some clips carry
// extra fields for) still export cleanly, with blanks where a given
// row has no value for that column.
// jsPsych's own bookkeeping field, not useful for analysis (see the
// instructions doc's Q&A) \u2014 left out of this CSV on purpose; it's still
// present in the raw per-participant JSON saveData.php writes, which is
// the real archival copy, not this QA export.
var CSV_EXCLUDE_FIELDS = ["internal_node_id"];

function downloadRowsAsCSV(rows, filename) {
  if (!rows.length) return;
  const headerSet = new Set();
  rows.forEach((r) => Object.keys(r).forEach((k) => {
    if (CSV_EXCLUDE_FIELDS.indexOf(k) === -1) headerSet.add(k);
  }));
  const headers = Array.from(headerSet);
  const escapeCell = (v) => {
    if (v === null || v === undefined) return "";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const lines = [headers.join(",")].concat(
    rows.map((r) => headers.map((h) => escapeCell(r[h])).join(","))
  );
  const blob = new Blob([lines.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------
// PLACEHOLDER TEXT — see companion doc. Nothing below is final wording.
// ---------------------------------------------------------------------

const welcome_screen = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<div style='max-width:560px;margin:0 auto;text-align:left;'>" +
    "<h2>Welcome</h2>" +
    "<p>In this study, you will watch several short animations of colored circles " +
    "moving and interacting with each other.</p>" +
    "<p>This page is a working <strong>prototype</strong> used to test how the task " +
    "behaves. The real consent form, payment details, and full instructions will " +
    "replace this screen before data collection begins.</p>" +
    "</div>",
  choices: ["Continue"],
  data: { screen: "welcome" }
};

const social_instructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<div style='max-width:560px;margin:0 auto;text-align:left;'>" +
    "<h2>Task 1: What was each circle trying to do?</h2>" +
    "<p>Watch the clip. Each circle has its own goal throughout the clip.</p>" +
    "<p>After the clip ends, one circle at a time will be outlined in white. " +
    "For each outlined circle, choose what you think it was trying to do: " +
    "<strong>Seek Help</strong>, <strong>Heal</strong>, or <strong>Harm Another</strong>.</p>" +
    "<p>First you'll try a short practice clip with feedback, so you can check your " +
    "understanding. You'll need to answer correctly before moving on to the real clips.</p>" +
    "</div>",
  choices: ["Start practice"],
  data: { screen: "social_instructions" }
};

const social_tutorial_done = {
  type: jsPsychHtmlButtonResponse,
  stimulus: function () {
    // Runs immediately after the social_tutorial trial in the timeline,
    // so the most recently completed trial's data IS that tutorial's
    // summary \u2014 no filter needed.
    const last = jsPsych.data.get().last(1).values()[0];
    const passed = last && last.tutorial_passed;
    const body = passed
      ? "You correctly identified all three goals. Now you'll see a couple of real " +
        "clips \u2014 this time without feedback, just like the main task."
      : "Let's move on \u2014 you can always come back to this if anything is unclear. " +
        "Now you'll see a couple of real clips, without feedback.";
    return (
      "<div style='max-width:560px;margin:0 auto;text-align:left;'>" +
      "<h2>" + (passed ? "Nice work." : "Thanks for trying that.") + "</h2>" +
      "<p>" + body + "</p></div>"
    );
  },
  choices: ["Continue"],
  data: { screen: "social_tutorial_done" }
};

const non_social_instructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<div style='max-width:560px;margin:0 auto;text-align:left;'>" +
    "<h2>Task 2: What color was each circle?</h2>" +
    "<p>Now you'll watch clips like before, but this time it's the circles' " +
    "<strong>original colors</strong> that matter, not what they were doing.</p>" +
    "<p>After each clip ends, every circle will turn gray. One circle at a time will " +
    "be outlined in white. For each outlined circle, choose its original color from " +
    "three options.</p>" +
    "<p>First, a short practice clip with feedback \u2014 you'll need to answer " +
    "correctly before moving on.</p>" +
    "</div>",
  choices: ["Start practice"],
  data: { screen: "non_social_instructions" }
};

const non_social_tutorial_done = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<div style='max-width:560px;margin:0 auto;text-align:left;'>" +
    "<h2>Nice work.</h2>" +
    "<p>Now a couple of real clips, without feedback.</p>" +
    "</div>",
  choices: ["Continue"],
  data: { screen: "non_social_tutorial_done" }
};

// ---------------------------------------------------------------------
// Trials
// ---------------------------------------------------------------------

const social_tutorial = {
  type: circleProbe,
  stimulus: stimulus_n3_scenario01_tutorial,
  condition: "social",
  goal_options: demoGoalOptions,
  probe_count: 3,
  tutorial_mode: "replay_until_correct",
  max_tutorial_rounds: 3,
  reveal_answer_in_feedback: true,
  allow_skip_animation: true, // [DEBUG-SKIP]
};

const social_trial = {
  type: circleProbe,
  stimulus: stimulus_n3_scenario02, // scripts/stimuli/n3-scenario-02.js — swap/remove this one line to change or revert it
  condition: "social",
  goal_options: demoGoalOptions,
  probe_count: 1, // one randomly selected agent, regardless of agent count
  tutorial_mode: "none",
  allow_skip_animation: true, // [DEBUG-SKIP]
};

const social_trial_6agent = {
  type: circleProbe,
  stimulus: stimulus_n6_scenario01, // scripts/stimuli/n6-scenario-01.js — swap/remove this one line to change or revert it
  condition: "social",
  goal_options: demoGoalOptions,
  probe_count: 1,
  tutorial_mode: "none",
  allow_skip_animation: true, // [DEBUG-SKIP]
};

const non_social_tutorial = {
  type: circleProbe,
  stimulus: stimulus_n3_scenario01_tutorial,
  condition: "non_social",
  probe_count: 1, // Non-social tutorial is a single pass, one probe, not 3
  tutorial_mode: "feedback_only",
  // reveal_answer_in_feedback stays false (default) on purpose \u2014 see
  // the "Answer wording" section of the instructions doc for why.
  allow_skip_animation: true, // [DEBUG-SKIP]
};

const non_social_trial = {
  type: circleProbe,
  stimulus: stimulus_n3_scenario02, // scripts/stimuli/n3-scenario-02.js — swap/remove this one line to change or revert it
  condition: "non_social",
  probe_count: 1,
  tutorial_mode: "none",
  allow_skip_animation: true, // [DEBUG-SKIP]
};

const non_social_trial_6agent = {
  type: circleProbe,
  stimulus: stimulus_n6_scenario01, // scripts/stimuli/n6-scenario-01.js — swap/remove this one line to change or revert it
  condition: "non_social",
  probe_count: 1,
  tutorial_mode: "none",
  allow_skip_animation: true, // [DEBUG-SKIP]
};

// ---------------------------------------------------------------------
// Results view — NOT part of the real experiment; lets you eyeball the
// probe-level rows that plugin-circle-probe.js wrote via jsPsych.data.write()
// ---------------------------------------------------------------------

const results_screen = {
  type: jsPsychHtmlButtonResponse,
  on_load: function () {
    // Every answer, from any circle-probe trial. Most trials ask exactly
    // one question, so their one row IS the answer. Social tutorial
    // trials can hold several answer rows plus one closing summary row;
    // that summary row never has a target_agent field, which is what the
    // check below excludes it by.
    const answerRows = () =>
      jsPsych.data.get().filter({ trial_type: "circle-probe" }).values().filter((r) => r.target_agent !== undefined);

    // Auto-download a CSV of every answer the moment this screen appears
    // (nothing is sent anywhere \u2014 purely a client-side export of what's
    // in memory, via the plain-array CSV helper above).
    window.circleProbeDownloadCSV = function () {
      downloadRowsAsCSV(answerRows(), "circle-probe-demo-data.csv");
    };
    window.circleProbeDownloadCSV();
  },
  stimulus: function () {
    const rows = jsPsych.data.get().filter({ trial_type: "circle-probe" }).values().filter((r) => r.target_agent !== undefined);
    const cells = rows
      .map(
        (r) =>
          "<tr>" +
          "<td>" + r.condition + "</td>" +
          "<td>" + r.is_tutorial + "</td>" +
          "<td>" + r.group_size + "</td>" +
          "<td>" + r.round + "</td>" +
          "<td>" + r.target_agent + "</td>" +
          "<td>" + r.target_true_label + "</td>" +
          "<td>" + r.selected_label + "</td>" +
          "<td>" + r.correct + "</td>" +
          "<td>" + r.rt_ms + "</td>" +
          "<td>" + JSON.stringify(r.final_positions) + "</td>" +
          "</tr>"
      )
      .join("");
    return (
      "<div style='max-width:760px;margin:0 auto;text-align:left;'>" +
      "<h2>Prototype finished \u2014 recorded probe-level rows</h2>" +
      "<p>A CSV of these rows should have just downloaded to your computer " +
      "(<code>circle-probe-demo-data.csv</code>). " +
      "<button type='button' onclick='window.circleProbeDownloadCSV()' " +
      "style='padding:4px 10px;border-radius:5px;cursor:pointer;'>Download again</button></p>" +
      "<p style='font-size:13px;color:var(--muted,#666);'>This table + CSV are QA-only; neither exists in the " +
      "real experiment. Every row was written the moment a button was clicked, via " +
      "<code>jsPsych.data.write()</code> inside plugin-circle-probe.js.</p>" +
      "<div style='max-height:320px;overflow:auto;'>" +
      "<table style='font-size:13px;border-collapse:collapse;width:100%;' border='1' cellpadding='4'>" +
      "<thead><tr><th>condition</th><th>is_tutorial</th><th>group_size</th><th>round</th>" +
      "<th>target</th><th>true</th><th>selected</th><th>correct</th><th>RT(ms)</th><th>final_positions</th></tr></thead>" +
      "<tbody>" + cells + "</tbody></table></div></div>"
    );
  },
  choices: ["Restart prototype"],
  data: { screen: "results_screen" },
  on_finish: function () {
    location.reload();
  }
};

// ---------------------------------------------------------------------

// One tutorial + one experimental trial per stimulus per task — this now
// matches exp-timeline.js exactly, which also runs one experimental trial
// per entry in `experimental_stimuli` (currently 2: the 3-agent and
// 6-agent scenarios). This is genuinely 2 real stimuli now, not the old
// "two identical trials" quirk this file used to have.
const timeline = [
  welcome_screen,
  social_instructions,
  social_tutorial,
  social_tutorial_done,
  social_trial,
  social_trial_6agent,
  non_social_instructions,
  non_social_tutorial,
  non_social_tutorial_done,
  non_social_trial,
  non_social_trial_6agent,
  results_screen
];

jsPsych.run(timeline);
