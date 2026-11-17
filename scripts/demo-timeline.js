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

var jsPsych = initJsPsych({
  on_finish: function () {
    console.log("Prototype run finished.");
  }
});

// Add ?debug to this page's URL to unlock a "skip animation" button
// during playback \u2014 never present otherwise, same convention as
// exp-timeline.js.
const debug_mode = new URLSearchParams(window.location.search).has('debug');

// Short click sound on every probe ANSWER button (not Continue/Skip/any
// other button). Put the file at audio/click_button_sound.mp3 next to
// index-demo.html to test locally; set to null to turn off.
const answer_click_sound = "audio/click_button_sound.mp3";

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
  choices: ["Continue"]
};

const social_instructions = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<div style='max-width:560px;margin:0 auto;text-align:left;'>" +
    "<h2>Task 1: What was each circle trying to do?</h2>" +
    "<p>Watch the clip. Each circle has its own goal throughout the clip.</p>" +
    "<p>After the clip ends, one circle at a time will be outlined in white. " +
    "For each outlined circle, choose what you think it was trying to do: " +
    "<strong>Seek Help</strong>, <strong>Give Help</strong>, or <strong>Harm Another</strong>.</p>" +
    "<p>First you'll try a short practice clip with feedback, so you can check your " +
    "understanding. You'll need to answer correctly before moving on to the real clips.</p>" +
    "</div>",
  choices: ["Start practice"]
};

const social_tutorial_done = {
  type: jsPsychHtmlButtonResponse,
  stimulus: function () {
    const last = jsPsych.data.get().filter({ phase: "clip" }).last(1).values()[0];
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
  choices: ["Continue"]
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
  choices: ["Start practice"]
};

const non_social_tutorial_done = {
  type: jsPsychHtmlButtonResponse,
  stimulus:
    "<div style='max-width:560px;margin:0 auto;text-align:left;'>" +
    "<h2>Nice work.</h2>" +
    "<p>Now a couple of real clips, without feedback.</p>" +
    "</div>",
  choices: ["Continue"]
};

// ---------------------------------------------------------------------
// Trials
// ---------------------------------------------------------------------

const social_tutorial = {
  type: circleProbe,
  stimulus: demoStimulus3Agents,
  condition: "social",
  goal_options: demoGoalOptions,
  probe_count: 3,
  tutorial_mode: "replay_until_correct",
  max_tutorial_rounds: 3,
  reveal_answer_in_feedback: true,
  allow_skip_animation: debug_mode,
  click_sound_src: answer_click_sound
};

const social_trial = {
  type: circleProbe,
  stimulus: demoStimulus3Agents,
  condition: "social",
  goal_options: demoGoalOptions,
  probe_count: 3,
  tutorial_mode: "none",
  allow_skip_animation: debug_mode,
  click_sound_src: answer_click_sound
};

const non_social_tutorial = {
  type: circleProbe,
  stimulus: demoStimulus3Agents,
  condition: "non_social",
  probe_count: 3,
  tutorial_mode: "feedback_only",
  // reveal_answer_in_feedback stays false (default) on purpose \u2014 see
  // the "Answer wording" section of the instructions doc for why.
  allow_skip_animation: debug_mode,
  click_sound_src: answer_click_sound
};

const non_social_trial = {
  type: circleProbe,
  stimulus: demoStimulus3Agents,
  condition: "non_social",
  probe_count: 3,
  tutorial_mode: "none",
  allow_skip_animation: debug_mode,
  click_sound_src: answer_click_sound
};

// ---------------------------------------------------------------------
// Results view — NOT part of the real experiment; lets you eyeball the
// probe-level rows that plugin-circle-probe.js wrote via jsPsych.data.write()
// ---------------------------------------------------------------------

const results_screen = {
  type: jsPsychHtmlButtonResponse,
  on_load: function () {
    // Auto-download a CSV of every probe-level row the moment this screen
    // appears. jsPsych's built-in localSave() builds the file and triggers
    // the browser's normal save-file dialog/download \u2014 nothing is sent
    // anywhere, it's purely a client-side export of what's in memory.
    window.circleProbeDownloadCSV = function () {
      jsPsych.data.get().filter({ phase: "probe" }).localSave("csv", "circle-probe-demo-data.csv");
    };
    window.circleProbeDownloadCSV();
  },
  stimulus: function () {
    const rows = jsPsych.data.get().filter({ phase: "probe" }).values();
    const cells = rows
      .map(
        (r) =>
          "<tr>" +
          "<td>" + r.condition + "</td>" +
          "<td>" + r.tutorial_mode + "</td>" +
          "<td>" + r.probe_index + "/" + r.probe_total + "</td>" +
          "<td>" + r.round + "</td>" +
          "<td>" + r.target_agent + "</td>" +
          "<td>" + r.target_true_label + "</td>" +
          "<td>" + r.selected_label + "</td>" +
          "<td>" + r.correct + "</td>" +
          "<td>" + r.rt_ms + "</td>" +
          "<td>" + r.freeze_x + ", " + r.freeze_y + "</td>" +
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
      "<thead><tr><th>condition</th><th>tutorial_mode</th><th>probe #</th><th>round</th>" +
      "<th>target</th><th>true</th><th>selected</th><th>correct</th><th>RT(ms)</th><th>freeze x,y</th></tr></thead>" +
      "<tbody>" + cells + "</tbody></table></div></div>"
    );
  },
  choices: ["Restart prototype"],
  on_finish: function () {
    location.reload();
  }
};

// ---------------------------------------------------------------------

// One tutorial + one experimental trial per task, matching exp-timeline.js
// (not two experimental trials — that was only ever a quirk of this
// standalone test harness, never the real pipeline).
const timeline = [
  welcome_screen,
  social_instructions,
  social_tutorial,
  social_tutorial_done,
  social_trial,
  non_social_instructions,
  non_social_tutorial,
  non_social_tutorial_done,
  non_social_trial,
  results_screen
];

jsPsych.run(timeline);
