/**
 * plugin-circle-probe.js
 *
 * Custom jsPsych 7 plugin implementing the "watch animation -> freeze frame
 * -> probe N circles one at a time" interaction described in
 * demo_social.py / demo_non_social.py, generalized to:
 *   - any number of agents (not hard-coded to 3)
 *   - either task via the `condition` parameter: "social" | "non_social"
 *   - three tutorial modes via `tutorial_mode`:
 *       "none"               - real experimental trial: no feedback
 *       "feedback_only"      - show correct/incorrect after each probe,
 *                              but always advance (no gating/replay)
 *       "replay_until_correct" - show feedback after each probe; if ANY
 *                              probe in the round was wrong, replay the
 *                              whole clip from the start and redo a fresh
 *                              round of probes, up to `max_tutorial_rounds`
 *                              times, before moving on regardless
 *
 * Rendering is done entirely with <canvas> + requestAnimationFrame
 * (no pre-rendered video file). Agent positions, "damage"/injury overlays,
 * and cosmetic particle effects are all computed from piecewise-linear
 * keyframe data supplied via `trial.stimulus`, exactly mirroring the
 * interpolate()/all_states() logic in the Python prototypes.
 *
 * Wording shown to participants (question prompts, goal-option labels,
 * feedback text) is passed in as parameters with placeholder defaults —
 * nothing user-facing is hard-coded here, so copy can be swapped from the
 * shared instructions doc without touching this file.
 *
 * Data: most trials ask exactly one question, so the trial's own
 * finishTrial() payload IS that one answer — no extra row, nothing to
 * tell apart. Only Social tutorial (which can ask several questions and
 * replay) writes one row per answer via jsPsych.data.write(), plus a
 * closing finishTrial() summary row; that summary row never has a
 * target_agent/correct/rt_ms field, which is how it's told apart from
 * the individual answer rows if you ever need to filter them out.
 *
 * @author (ported from demo_social.py / demo_non_social.py)
 */

var circleProbe = (function (jspsych) {
  "use strict";

  const DEFAULT_GOAL_OPTIONS = {
    seek_help: "Seek Help",
    heal: "Heal",
    harm_another: "Harm Another"
  };

  const info = {
    name: "circle-probe",
    parameters: {
      /** The stimulus config object — see stimuli-demo.js for the schema. */
      stimulus: { type: jspsych.ParameterType.OBJECT, default: undefined },
      /** "social" (goal task) or "non_social" (color task). */
      condition: { type: jspsych.ParameterType.STRING, default: "social" },
      /** How many of this clip's agents to probe (sampled w/o replacement). */
      probe_count: { type: jspsych.ParameterType.INT, default: 3 },
      /** Optional explicit override of which agents to probe, in order
       *  (mainly for testing/demoing); normally leave null and let the
       *  plugin randomize. */
      probe_agent_ids: { type: jspsych.ParameterType.COMPLEX, default: null, array: true },
      /** "none" | "feedback_only" | "replay_until_correct" — see file header. */
      tutorial_mode: { type: jspsych.ParameterType.STRING, default: "none" },
      /** Only used by "replay_until_correct": give up gating after this many
       *  full rounds and move on anyway (flagging the trial data instead of
       *  blocking the participant indefinitely). */
      max_tutorial_rounds: { type: jspsych.ParameterType.INT, default: 3 },
      /** When true, incorrect feedback names the correct answer (useful for
       *  the Social/goal tutorial, where the label is worth teaching —
       *  normally left false for Non-social/color, where the specific color
       *  of THIS clip's agents has no carry-over to the real trials). */
      reveal_answer_in_feedback: { type: jspsych.ParameterType.BOOL, default: false },
      /** Shuffles the Non-social color-swatch order each probe. Has NO
       *  effect on the Social task \u2014 those buttons are always in the
       *  fixed order goal_options defines, by design (see stimuli-demo.js). */
      randomize_option_order: { type: jspsych.ParameterType.BOOL, default: true },
      /** Social-task answer wording, keyed by goal id. PLACEHOLDER. */
      goal_options: { type: jspsych.ParameterType.OBJECT, default: DEFAULT_GOAL_OPTIONS },
      /** Question prompt shown above the options. PLACEHOLDER TEXT. */
      prompt_social: {
        type: jspsych.ParameterType.STRING,
        default: "What was the outlined circle trying to do?"
      },
      prompt_non_social: {
        type: jspsych.ParameterType.STRING,
        default: "What color was the outlined circle?"
      },
      feedback_correct_text: { type: jspsych.ParameterType.STRING, default: "Correct!" },
      feedback_incorrect_text: { type: jspsych.ParameterType.STRING, default: "Not quite." },
      /** Appended after feedback_incorrect_text when reveal_answer_in_feedback
       *  is true. {{answer}} is replaced with the goal label / color name. */
      feedback_reveal_template_social: {
        type: jspsych.ParameterType.STRING,
        default: "This circle was actually trying to {{answer}}."
      },
      feedback_reveal_template_non_social: {
        type: jspsych.ParameterType.STRING,
        default: "This circle was actually {{answer}}."
      },
      /** Shown briefly between rounds of a "replay_until_correct" tutorial. */
      round_retry_message: {
        type: jspsych.ParameterType.STRING,
        default: "Let's watch that once more so you can check each circle's goal."
      },
      /** Shown once if max_tutorial_rounds is reached without a perfect round. */
      tutorial_exhausted_message: {
        type: jspsych.ParameterType.STRING,
        default: "Let's move on to the main task."
      },
      /** Label on the button the participant clicks to leave an interstitial
       *  (between-round "watch again" message) at their own pace. */
      continue_button_text: { type: jspsych.ParameterType.STRING, default: "Continue" },
      /** Pause (ms) after an answer before moving on; feedback trials get
       *  this PLUS extra time for the participant to read the feedback. */
      inter_probe_delay_ms: { type: jspsych.ParameterType.INT, default: 250 },
      feedback_delay_ms: { type: jspsych.ParameterType.INT, default: 650 },
      /** When true, shows a small button during playback that jumps
       *  straight to the freeze frame/probes. Meant to be wired up from
       *  the timeline based on a debug flag (e.g. "?debug" in the URL) —
       *  never true for a real participant run. Re-appears on every
       *  tutorial replay, not just the first viewing. */
      // [DEBUG-SKIP] delete this whole feature before real data collection —
      // every line tagged [DEBUG-SKIP] in this file, exp-timeline.js and
      // demo-timeline.js is part of it. Find them all with:
      //   grep -rn "DEBUG-SKIP" scripts/
      allow_skip_animation: { type: jspsych.ParameterType.BOOL, default: false }, // [DEBUG-SKIP]
      skip_button_text: { type: jspsych.ParameterType.STRING, default: "Skip animation (debug)" }, // [DEBUG-SKIP]
      /** Separate from allow_skip_animation above: that one only skips the
       *  clip playback (you still answer the probe(s) afterward). This one
       *  ends the WHOLE trial immediately -- animation, probes, tutorial
       *  replay rounds and all -- and moves straight to whatever's next in
       *  the timeline, for quickly clicking through every screen during
       *  testing. Writes one clearly-flagged row (debug_skipped: true) so
       *  it's obvious in the data and easy to filter out, never a normal
       *  answer row. */
      allow_skip_trial: { type: jspsych.ParameterType.BOOL, default: false }, // [DEBUG-SKIP]
      skip_trial_button_text: { type: jspsych.ParameterType.STRING, default: "Skip whole trial (debug)" } // [DEBUG-SKIP]
    }
  };

  // ---------------------------------------------------------------------
  // Pure helper functions (keyframe interpolation + drawing). Kept outside
  // the class body so they're easy to unit-test / reuse independently.
  // ---------------------------------------------------------------------

  function interpolate2D(keyframes, t) {
    if (t <= keyframes[0][0]) return [keyframes[0][1], keyframes[0][2]];
    for (let i = 0; i < keyframes.length - 1; i++) {
      const t0 = keyframes[i][0], x0 = keyframes[i][1], y0 = keyframes[i][2];
      const t1 = keyframes[i + 1][0], x1 = keyframes[i + 1][1], y1 = keyframes[i + 1][2];
      if (t <= t1) {
        const p = (t - t0) / (t1 - t0);
        return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p];
      }
    }
    const last = keyframes[keyframes.length - 1];
    return [last[1], last[2]];
  }

  function interpolate1D(keyframes, t, fallback) {
    if (!keyframes || keyframes.length === 0) return fallback || 0;
    if (t <= keyframes[0][0]) return keyframes[0][1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      const t0 = keyframes[i][0], v0 = keyframes[i][1];
      const t1 = keyframes[i + 1][0], v1 = keyframes[i + 1][1];
      if (t <= t1) {
        const p = (t - t0) / (t1 - t0);
        return v0 + (v1 - v0) * p;
      }
    }
    return keyframes[keyframes.length - 1][1];
  }

  function agentStateAt(stim, agentId, t) {
    const a = stim.agents[agentId];
    const [x, y] = interpolate2D(a.keyframes, t);
    const damage = interpolate1D(a.damage_keyframes, t, 0);
    return { x, y, damage, radius: stim.base_radius };
  }

  function scentFragmentStateAt(frag, t) {
    const kf = frag.keyframes;
    const t0 = kf[0][0], t1 = kf[kf.length - 1][0];
    if (!(t >= t0 && t < t1)) return null;
    const [x, y] = interpolate2D(kf, t);
    const remaining = t1 - t;
    const radius = 4.5 * Math.min(1, remaining / 0.45);
    return { x, y, radius };
  }

  function drawFilledCircle(ctx, x, y, r, color, strokeColor) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    if (strokeColor) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
    }
  }

  function drawDamageWedge(ctx, x, y, r, damage, bgColor) {
    const extentDeg = 12 + damage * 120;
    // Tkinter's create_arc(start=115, ...) sweeps counterclockwise on
    // screen from angle 115\u00b0; canvas's arc() sweeps clockwise for
    // increasing angle, so the same on-screen point/direction is
    // canvas angle = -115\u00b0 (not the earlier -145\u00b0 approximation).
    const startDeg = -115;
    const startRad = (startDeg * Math.PI) / 180;
    const endRad = ((startDeg - extentDeg) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r + 0.5, startRad, endRad, true);
    ctx.closePath();
    ctx.fillStyle = bgColor;
    ctx.fill();
  }

  function drawPlusMark(ctx, x, y, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 3, y);
    ctx.lineTo(x + 3, y);
    ctx.moveTo(x, y - 3);
    ctx.lineTo(x, y + 3);
    ctx.stroke();
  }

  function drawHealMarks(ctx, cx, cy, t, fps, baseRadius) {
    const frame = t * fps;
    const angle = frame * 0.35;
    for (let k = 0; k < 4; k++) {
      const a = angle + k * 1.57;
      const px = cx + (baseRadius + 8) * Math.cos(a);
      const py = cy + (baseRadius + 8) * Math.sin(a);
      drawPlusMark(ctx, px, py, "#8ef0a8");
    }
  }

  function drawAttackMarks(ctx, cx, cy, t, fps) {
    const frame = t * fps;
    const angle = frame * 0.6;
    ctx.strokeStyle = "#ff6b6b";
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const dx = 14 + k * 3;
      const a = angle + k;
      const x1 = cx - dx * Math.cos(a);
      const y1 = cy - dx * Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + 9, y1 - 6);
      ctx.stroke();
    }
  }

  function drawDashedLine(ctx, x1, y1, x2, y2, color) {
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draws the full scene at time t. When showEffects is false, this is the
   * "freeze frame": plain circles only, no damage/particles/sparkles — per
   * spec, both tasks show complete, effect-free circles after the clip ends.
   * Returns the computed per-agent {x,y,radius,damage} states so callers
   * can position the probe ring without recomputing interpolation.
   */
  function drawScene(ctx, stim, t, { showEffects, grayscale }) {
    const W = stim.canvas.width, H = stim.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = grayscale ? "#232323" : stim.background;
    ctx.fillRect(0, 0, W, H);

    const agentIds = Object.keys(stim.agents);
    const states = {};
    agentIds.forEach((id) => {
      states[id] = agentStateAt(stim, id, t);
    });

    agentIds.forEach((id) => {
      const st = states[id];
      const color = grayscale ? "#a8a8a8" : stim.agents[id].color;
      // No outline, matching the original demo_social.py / demo_non_social.py
      // (canvas.create_oval(..., outline="")). The light background already
      // handles contrast; an added stroke was tried and dropped per review.
      drawFilledCircle(ctx, st.x, st.y, st.radius, color);
      if (showEffects && !grayscale && st.damage > 0.01) {
        drawDamageWedge(ctx, st.x, st.y, st.radius, st.damage, stim.background);
      }
    });

    if (!showEffects) return states;

    (stim.bleeding_effects || []).forEach((effect) => {
      const st = states[effect.agent];
      const color = stim.agents[effect.agent].color;
      effect.times.forEach((onset, i) => {
        const age = t - onset;
        if (age >= 0 && age < 0.8) {
          const px = st.x + st.radius + 6 + 26 * age;
          const py = st.y + 13 * Math.sin(i * 1.7) - 22 * age;
          drawFilledCircle(ctx, px, py, 3.5, color);
        }
      });
    });

    (stim.heal_windows || []).forEach((w) => {
      if (t >= w.start && t <= w.end) {
        const st = states[w.agent];
        drawHealMarks(ctx, st.x, st.y, t, stim.fps, stim.base_radius);
      }
    });

    (stim.scent_fragments || []).forEach((frag) => {
      const piece = scentFragmentStateAt(frag, t);
      if (piece) {
        const color = stim.agents[frag.source_agent].color;
        ctx.save();
        drawFilledCircle(ctx, piece.x, piece.y, piece.radius, color);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#fce0c2";
        ctx.beginPath();
        ctx.arc(piece.x, piece.y, piece.radius, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }
    });

    (stim.attack_windows || []).forEach((w) => {
      if (t >= w.start && t <= w.end) {
        const st = states[w.agent];
        drawAttackMarks(ctx, st.x, st.y, t, stim.fps);
      }
    });

    (stim.collision_lines || []).forEach((cl) => {
      if (t >= cl.start && t <= cl.end) {
        const a = states[cl.from], b = states[cl.to];
        drawDashedLine(ctx, a.x, a.y, b.x, b.y, "#ffb3b3");
      }
    });

    return states;
  }

  function drawProbeRing(ctx, x, y, r) {
    // Plain white ring, no black edge (the original script had one —
    // outline="#101010" width=9 underneath the white — but it's been
    // dropped here per review).
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  }

  let stylesInjected = false;
  function injectStylesOnce() {
    if (stylesInjected) return;
    stylesInjected = true;
    const style = document.createElement("style");
    style.id = "circle-probe-styles";
    style.textContent = `
      .cp-wrap { display:flex; flex-direction:column; align-items:center; gap:14px; }
      .cp-canvas { background:#13232e; border-radius:6px; width:100%; display:block; }
      .cp-question { font-size:18px; font-weight:600; color:#222; min-height:1.4em; text-align:center; }
      .cp-options { display:flex; gap:16px; flex-wrap:wrap; justify-content:center; min-height:70px; }
      .cp-option-btn {
        /* width/height/display set explicitly (not just omitted) so this
           survives being dropped into a page with its own generic,
           unscoped "button" element-selector rule elsewhere in the
           project's CSS (that's exactly what was overriding these). */
        width:auto; height:auto; display:inline-block;
        font-size:16px; font-weight:600; padding:10px 22px; min-width:150px;
        border-radius:8px; border:2px solid #5d788b; background:#243b4b; color:#f2f6fa;
        cursor:pointer; transition:background .15s, border-color .15s;
      }
      .cp-option-btn:hover:not(:disabled) { background:#304d60; border-color:#91adbf; }
      .cp-option-btn:disabled { cursor:default; opacity:.85; }
      .cp-option-btn.cp-selected { border-color:#ffffff; }
      .cp-color-btn {
        width:auto; height:auto;
        display:flex; flex-direction:column; align-items:center; gap:6px;
        min-width:88px; padding:10px 14px; border-radius:8px;
        border:2px solid #777; background:#343434; cursor:pointer;
      }
      .cp-color-btn:hover:not(:disabled) { border-color:#c9c9c9; }
      .cp-color-btn:disabled { cursor:default; opacity:.85; }
      .cp-color-btn.cp-selected { border-color:#ffffff; }
      .cp-swatch { width:40px; height:40px; border-radius:50%; border:2px solid #dedede; display:block; }
      .cp-swatch-label { font-size:13px; color:#eaeaea; }
      .cp-feedback { font-size:15px; font-weight:600; min-height:1.4em; }
      .cp-feedback-correct { color:#2e8b57; }
      .cp-feedback-incorrect { color:#c0392b; }
      /* [DEBUG-SKIP] start — delete both rules below before production */
      .cp-skip-btn {
        width:auto; height:auto; align-self:flex-end;
        font-size:12px; padding:4px 10px; border-radius:5px;
        border:1px dashed #9aa5ab; background:transparent; color:#8a949a;
        cursor:pointer;
      }
      .cp-skip-btn:hover { background:#f0f0f0; color:#444; }
      .cp-skip-trial-btn {
        width:auto; height:auto; align-self:flex-end;
        font-size:12px; padding:4px 10px; border-radius:5px;
        border:1px dashed #c0392b; background:transparent; color:#c0392b;
        cursor:pointer; margin-top:4px;
      }
      .cp-skip-trial-btn:hover { background:#fdecea; }
      /* [DEBUG-SKIP] end */
    `;
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------

  class CircleProbePlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    trial(display_element, trial) {
      injectStylesOnce();

      const stim = trial.stimulus;
      const isSocial = trial.condition === "social";
      const agentIds = Object.keys(stim.agents);
      const probeCount = Math.min(trial.probe_count, agentIds.length);
      const goalOptions = trial.goal_options;
      // True ONLY for Social tutorial (the one case that can ask more than
      // one question in a single trial, via replay rounds). Every other
      // trial \u2014 experimental, Non-social tutorial \u2014 always asks exactly
      // one question, so it gets exactly one data row, full stop: no
      // phase field, no separate "probe" + "trial_summary" split, nothing
      // to tell apart because there's only ever one thing.
      const multiAnswerTrial = probeCount > 1 || trial.tutorial_mode === "replay_until_correct";
      const tutorialMode = trial.tutorial_mode; // "none" | "feedback_only" | "replay_until_correct"
      const showFeedback = tutorialMode !== "none";
      const replayGated = tutorialMode === "replay_until_correct";

      display_element.innerHTML = `
        <div class="cp-wrap">
          <canvas class="cp-canvas"></canvas>
          <!-- [DEBUG-SKIP] -->
          ${trial.allow_skip_animation ? '<button type="button" class="cp-skip-btn">' + trial.skip_button_text + '</button>' : ""}
          <!-- [DEBUG-SKIP] -->
          ${trial.allow_skip_trial ? '<button type="button" class="cp-skip-trial-btn">' + trial.skip_trial_button_text + '</button>' : ""}
          <div class="cp-question" style="visibility:hidden;"></div>
          <div class="cp-options" style="visibility:hidden;"></div>
          <div class="cp-feedback"></div>
        </div>
      `;

      const skipBtn = display_element.querySelector(".cp-skip-btn"); // [DEBUG-SKIP]
      const skipTrialBtn = display_element.querySelector(".cp-skip-trial-btn"); // [DEBUG-SKIP]
      if (skipTrialBtn) { // [DEBUG-SKIP] start — delete this whole block before production
        skipTrialBtn.addEventListener("click", () => {
          this.jsPsych.finishTrial({
            stimulus_id: stim.stimulus_id,
            condition: trial.condition,
            is_tutorial: trial.tutorial_mode === "none" ? 0 : 1,
            debug_skipped: true
          });
        });
      } // [DEBUG-SKIP] end
      const canvas = display_element.querySelector(".cp-canvas");
      // Render at device-pixel resolution so the clip stays crisp on
      // Retina/high-DPI screens, while every draw call below keeps using
      // the stimulus's own logical coordinates (0..canvas.width/height) —
      // ctx.scale() maps those onto the higher-res backing store.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(stim.canvas.width * dpr);
      canvas.height = Math.round(stim.canvas.height * dpr);
      canvas.style.maxWidth = stim.canvas.width + "px";
      canvas.style.aspectRatio = stim.canvas.width + " / " + stim.canvas.height;
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      const questionEl = display_element.querySelector(".cp-question");
      const optionsEl = display_element.querySelector(".cp-options");
      const feedbackEl = display_element.querySelector(".cp-feedback");

      const probeRows = [];
      let probeOrder = [];
      let probeIndex = 0;
      let round = 1;
      let roundHasError = false;
      let singleAnswerFields = null; // used only when !multiAnswerTrial
      let probeStartTime = 0;
      let playbackStart = null;
      let frozenStates = null;
      let currentTarget = null;
      let currentOptions = [];
      // Non-social TUTORIAL only: the tutorial probes every agent in the
      // clip (not just one, like a real trial), so with only 3 agents
      // total, every probe's option set is necessarily the same 3 colors
      // -- just possibly reshuffled to new screen positions each time if
      // left to the normal per-probe shuffle. That reshuffling makes the
      // tutorial harder to follow for no reason (a real trial never
      // repeats like this, so this isn't a concern anywhere else). Fixed
      // once, lazily, on the first probe, and reused for every remaining
      // probe AND every retry round in this same trial, so each color
      // sits in one consistent on-screen position throughout -- still
      // randomized (so it's not predictably always the same layout
      // across participants), just not re-randomized probe to probe.
      let fixedNonSocialTutorialOrder = null;

      const buildProbeOrder = () => {
        let order =
          trial.probe_agent_ids && trial.probe_agent_ids.length
            ? trial.probe_agent_ids.slice()
            : this.jsPsych.randomization.sampleWithoutReplacement(agentIds, probeCount);
        return this.jsPsych.randomization.shuffle(order);
      };

      let skippedThisPlayback = false; // [DEBUG-SKIP]

      const playbackLoop = (now) => {
        if (skippedThisPlayback) return; // [DEBUG-SKIP] skip button already moved us on
        if (playbackStart === null) playbackStart = now;
        const t = Math.min((now - playbackStart) / 1000, stim.duration);
        drawScene(ctx, stim, t, { showEffects: true, grayscale: false });
        if (t >= stim.duration) {
          beginProbes();
          return;
        }
        requestAnimationFrame(playbackLoop);
      };

      const redrawFrozen = () =>
        drawScene(ctx, stim, stim.duration, { showEffects: false, grayscale: !isSocial });

      const playClip = () => {
        playbackStart = null;
        skippedThisPlayback = false; // [DEBUG-SKIP]
        questionEl.style.visibility = "hidden";
        optionsEl.style.visibility = "hidden";
        feedbackEl.textContent = "";
        feedbackEl.className = "cp-feedback";
        if (skipBtn) skipBtn.style.display = ""; // [DEBUG-SKIP]
        requestAnimationFrame(playbackLoop);
      };

      // [DEBUG-SKIP] start — this whole if-block
      if (skipBtn) {
        skipBtn.addEventListener("click", () => {
          if (skippedThisPlayback) return;
          skippedThisPlayback = true;
          beginProbes();
        });
      }
      // [DEBUG-SKIP] end

      const startRound = () => {
        probeOrder = buildProbeOrder();
        probeIndex = 0;
        roundHasError = false;
        playClip();
      };

      const beginProbes = () => {
        if (skipBtn) skipBtn.style.display = "none"; // [DEBUG-SKIP]
        frozenStates = redrawFrozen();
        questionEl.style.visibility = "visible";
        optionsEl.style.visibility = "visible";
        showProbe();
      };

      // Participant-paced: shows a message and a single button; the
      // participant decides when they're done reading, rather than a
      // timer deciding for them (this matters here because "watch again"
      // is a full instruction, not a quick correct/incorrect flash).
      const showInterstitial = (text, after) => {
        questionEl.style.visibility = "visible";
        questionEl.textContent = text;
        feedbackEl.textContent = "";
        optionsEl.style.visibility = "visible";
        optionsEl.innerHTML = "";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cp-option-btn";
        btn.textContent = trial.continue_button_text;
        btn.addEventListener("click", () => {
          optionsEl.innerHTML = "";
          after();
        });
        optionsEl.appendChild(btn);
      };

      const drawRingOn = (agentId) => {
        frozenStates = redrawFrozen();
        const st = frozenStates[agentId];
        drawProbeRing(ctx, st.x, st.y, st.radius + 12);
      };

      const correctKeyFor = (targetId) => (isSocial ? stim.agents[targetId].goal : targetId);

      const buildOptionsForProbe = (targetId) => {
        if (isSocial) {
          // Fixed order, every probe, every trial, every participant \u2014
          // whatever order goal_options' keys are defined in (see
          // stimuli-demo.js) is the on-screen left-to-right order.
          // randomize_option_order does NOT apply here by design; it only
          // affects the Non-social color swatches below.
          const keys = Object.keys(goalOptions);
          return keys.map((key) => ({ key, label: goalOptions[key] }));
        }
        if (tutorialMode !== "none") {
          // Non-social tutorial: fixed on-screen order, computed once,
          // reused for every probe/round in this trial (see comment on
          // fixedNonSocialTutorialOrder above).
          if (!fixedNonSocialTutorialOrder) {
            fixedNonSocialTutorialOrder = this.jsPsych.randomization.shuffle(agentIds);
          }
          const others = agentIds.filter((id) => id !== targetId);
          const distractorCount = Math.min(2, others.length);
          const distractors = this.jsPsych.randomization.sampleWithoutReplacement(others, distractorCount);
          const thisProbeIds = new Set([targetId, ...distractors]);
          const opts = fixedNonSocialTutorialOrder.filter((id) => thisProbeIds.has(id));
          return opts.map((id) => ({ key: id, label: stim.agents[id].color_name, color: stim.agents[id].color }));
        }
        const others = agentIds.filter((id) => id !== targetId);
        const distractorCount = Math.min(2, others.length);
        const distractors = this.jsPsych.randomization.sampleWithoutReplacement(others, distractorCount);
        let opts = [targetId, ...distractors];
        if (trial.randomize_option_order) opts = this.jsPsych.randomization.shuffle(opts);
        return opts.map((id) => ({ key: id, label: stim.agents[id].color_name, color: stim.agents[id].color }));
      };

      const renderOptions = (opts) => {
        optionsEl.innerHTML = "";
        opts.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = isSocial ? "cp-option-btn" : "cp-color-btn";
          btn.dataset.key = opt.key;
          if (isSocial) {
            btn.textContent = opt.label;
          } else {
            btn.innerHTML =
              '<span class="cp-swatch" style="background:' + opt.color + '"></span>' +
              '<span class="cp-swatch-label">' + opt.label + "</span>";
          }
          btn.addEventListener("click", () => onAnswer(opt.key, btn));
          optionsEl.appendChild(btn);
        });
      };

      const showProbe = () => {
        currentTarget = probeOrder[probeIndex];
        currentOptions = buildOptionsForProbe(currentTarget);
        drawRingOn(currentTarget);
        const promptText = isSocial ? trial.prompt_social : trial.prompt_non_social;
        questionEl.textContent = promptText + "  (" + (probeIndex + 1) + "/" + probeOrder.length + ")";
        feedbackEl.textContent = "";
        feedbackEl.className = "cp-feedback";
        renderOptions(currentOptions);
        probeStartTime = performance.now();
      };

      const buildFeedbackText = (correct, targetId) => {
        if (correct) return trial.feedback_correct_text;
        if (!trial.reveal_answer_in_feedback) return trial.feedback_incorrect_text;
        const answer = isSocial ? goalOptions[stim.agents[targetId].goal] : stim.agents[targetId].color_name;
        const template = isSocial ? trial.feedback_reveal_template_social : trial.feedback_reveal_template_non_social;
        return trial.feedback_incorrect_text + " " + template.replace("{{answer}}", answer);
      };

      const onAnswer = (selectedKey, btnEl) => {
        // RT = time from the moment renderOptions() put the three buttons
        // on screen (showProbe() sets probeStartTime right after that
        // call) to this click handler firing \u2014 "how long they thought".
        const rt = performance.now() - probeStartTime;
        const correct = selectedKey === correctKeyFor(currentTarget);
        if (!correct) roundHasError = true;

        // Every agent's position at freeze time, not just the target's —
        // e.g. { orange: [358, 246], sky_blue: [480, 182], rose: [455, 290] }
        const final_positions = {};
        agentIds.forEach((id) => {
          final_positions[id] = [
            Math.round(frozenStates[id].x * 100) / 100,
            Math.round(frozenStates[id].y * 100) / 100
          ];
        });

        const answerFields = {
          stimulus_id: stim.stimulus_id,
          condition: trial.condition,
          is_tutorial: tutorialMode === "none" ? 0 : 1,
          group_size: agentIds.length,
          round: round, // only varies (>1) for Social tutorial's replays
          target_agent: currentTarget, // a color name, e.g. "sky_blue" — never task-prefixed, since the same clip/agent can appear in either task across participants
          // Internal keys, not display text, so both fields use the same
          // vocabulary and can be compared directly (this literally is
          // correctKeyFor's own logic): social -> a goal key like
          // "harm_another"; non_social -> an agent id like "sky_blue". The
          // human-readable versions shown to participants (goal_options'
          // values, color_name) are a presentation-only concern and never
          // appear in the recorded data.
          target_true_label: correctKeyFor(currentTarget),
          selected_label: selectedKey,
          correct: correct ? 1 : 0,
          rt_ms: Math.round(rt),
          // Unlike target_true_label/selected_label, this one IS meant to
          // show what the participant actually read on screen (e.g. "Give
          // Help", "Sky Blue") — it exists to reconstruct their experience
          // (option order, wording seen) for things like position-bias
          // checks, not to be compared against the internal-key fields.
          options_shown: currentOptions.map((o) => o.label),
          final_positions: final_positions
        };

        if (multiAnswerTrial) {
          // Social tutorial only: this trial can ask more than one
          // question (and can replay), so each answer is written as its
          // own row the instant it happens. The trial's closing summary
          // row (written by endTrial() below) never has a target_agent/
          // correct/rt_ms field, so filtering for rows that DO have one
          // of those is how you tell an individual answer apart from
          // that summary row \u2014 no separate "phase" flag needed.
          const row = Object.assign({}, answerFields);
          probeRows.push(row);
          this.jsPsych.data.write(row);
        } else {
          // Every other trial type asks exactly one question. Nothing is
          // written yet \u2014 these fields become the trial's ONE AND ONLY
          // data row directly, via finishTrial() in endTrial() below. No
          // phase field, because there's only ever one row for this
          // trial; there's nothing to tell it apart from.
          singleAnswerFields = answerFields;
        }

        Array.from(optionsEl.querySelectorAll("button")).forEach((b) => (b.disabled = true));
        if (btnEl) btnEl.classList.add("cp-selected");

        if (showFeedback) {
          feedbackEl.textContent = buildFeedbackText(correct, currentTarget);
          feedbackEl.className = "cp-feedback " + (correct ? "cp-feedback-correct" : "cp-feedback-incorrect");
        }

        const delay = showFeedback ? trial.inter_probe_delay_ms + trial.feedback_delay_ms : trial.inter_probe_delay_ms;

        setTimeout(() => {
          probeIndex += 1;
          if (probeIndex < probeOrder.length) {
            showProbe();
            return;
          }
          // round finished
          if (replayGated && roundHasError && round < trial.max_tutorial_rounds) {
            round += 1;
            showInterstitial(trial.round_retry_message, startRound);
            return;
          }
          if (replayGated && roundHasError) {
            // exhausted max_tutorial_rounds without a perfect round
            showInterstitial(trial.tutorial_exhausted_message, () => endTrial(false));
            return;
          }
          endTrial(!roundHasError);
        }, delay);
      };

      const endTrial = (passed) => {
        if (multiAnswerTrial) {
          // Social tutorial only — this trial asked (possibly several
          // rounds of) multiple questions, each already written as its
          // own row above. This closing row is jsPsych's own required
          // "this trial is done" record, enriched with a few totals for
          // convenience; it has no target_agent/correct/rt_ms fields,
          // which is what tells it apart from the individual answer rows.
          this.jsPsych.finishTrial({
            stimulus_id: stim.stimulus_id,
            condition: trial.condition,
            is_tutorial: 1,
            group_size: agentIds.length,
            probe_agent_ids: probeOrder,
            n_probes: probeOrder.length,
            n_correct: probeRows.filter((r) => r.round === round && r.correct === 1).length,
            rounds_used: round,
            tutorial_passed: !!passed,
            probes: probeRows
          });
        } else {
          // Exactly one question was asked in this trial; that one answer
          // IS this trial's data \u2014 no separate row, no phase field.
          this.jsPsych.finishTrial(singleAnswerFields);
        }
      };

      startRound();
    }
  }

  CircleProbePlugin.info = info;
  return CircleProbePlugin;
})(jsPsychModule);
