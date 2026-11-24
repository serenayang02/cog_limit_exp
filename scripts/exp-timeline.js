/* global vars (needed to advance past instructions) */
var check_score = 0;
var total_bonus = 0;

/* initialize jsPsych */
var jsPsych = initJsPsych({
    on_finish: function() {
      console.log('Done with the task!')
      // Submit data
      var urlParams = parseURLParams(window.location.href);

      data = {
        worker: (urlParams.workerId === undefined)? '' : urlParams.assignmentId[0],
        assignment: (urlParams.assignmentId === undefined)? '' : urlParams.assignmentId[0],
        hit: (urlParams.hitId === undefined)? '' : urlParams.hitId[0],
        timestamp: Date.now(),
        version: 'Tracking Multiple Minds: Agent Load x Task Type (prototype)',
        data: jsPsych.data.get().json()
      };

      $('body').load('templates/debrief.html', function(){
        $('#total-bonus').html(sprintf('$%0.2f', total_bonus));
      });

      if (urlParams.hasOwnProperty('debug')) {
        console.log(data);
      } else {
        save_data(data);
      }
    },
    show_progress_bar: true
  });

  /* preload images
   * NOTE: the original template preloaded "images/widget_*.jpg" as a demo —
   * those belong to an unrelated starter task and aren't used anywhere in
   * this study, so the list is empty for now. If anything in this
   * experiment ever needs preloaded images again, add them here. */
  const preload_images = [];

  /* -------------------------------------------------------------------
   * STIMULUS POOL
   * PROTOTYPE: a single 3-agent clip (from stimuli-demo.js), reused for
   * both tasks' tutorial AND "experimental" trials just to exercise the
   * pipeline end to end. Replace/extend `experimental_stimuli` with the
   * real stimulus set once more clips exist at each agent-load level
   * (current design: 3, 6, and 9 agents) — everything below (trial
   * builders, blocks) already generalizes to a list of stimuli at any
   * agent count, not just this one 3-agent demo clip.
   * TODO: once real per-load stimulus sets exist, also implement the
   * "swap which stimulus set is used for which task across participants"
   * counterbalance described in the design doc (Section 4) — not coded
   * yet since there's only one stimulus to work with so far.
   * ------------------------------------------------------------------- */
  const tutorial_stimulus = demoStimulus3Agents;       // scripts/stimuli-demo.js — unchanged, still the tutorial clip
  // Real experimental scenarios designed so far (scripts/stimuli-experimental-*-v1.js).
  // Easy to delete/replace later: remove an entry here (and its <script>
  // tag) to drop a scenario; add more entries once 9-agent ones exist too.
  const experimental_stimuli = [experimentalStimulus3v1, experimentalStimulus6v1];

  /* [DEBUG-SKIP] ?debug in the URL (same convention already used below in
   * on_finish) also unlocks a "skip animation" button during playback, for
   * anyone testing the pipeline. It never appears for a real participant
   * run as-is, but delete this whole feature before go-live anyway — find
   * every piece of it (this file, plugin-circle-probe.js, demo-timeline.js)
   * with: grep -rn "DEBUG-SKIP" scripts/ */
  const debug_mode = new URLSearchParams(window.location.search).has('debug'); // [DEBUG-SKIP]

  /* -------------------------------------------------------------------
   * PLACEHOLDER INSTRUCTION TEXT
   * Every string here is also in the shared "Instructions placeholder
   * copy" doc — edit there, then paste the final wording back in below.
   * ------------------------------------------------------------------- */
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

  /* -------------------------------------------------------------------
   * TRIAL BUILDERS
   * probe_count differs by trial type per the design doc: the Social
   * tutorial probes ALL THREE tutorial agents (so participants confirm
   * they understand every goal category before continuing), while every
   * other trial \u2014 Non-social tutorial included \u2014 probes exactly ONE
   * randomly selected agent, regardless of how many agents are in the
   * clip.
   * ------------------------------------------------------------------- */
  function make_social_trial(stimulus, is_tutorial) {
    return {
      type: circleProbe,
      stimulus: stimulus,
      condition: "social",
      goal_options: demoGoalOptions,
      probe_count: is_tutorial ? 3 : 1,
      tutorial_mode: is_tutorial ? "replay_until_correct" : "none",
      max_tutorial_rounds: 3,
      reveal_answer_in_feedback: is_tutorial,
      allow_skip_animation: debug_mode // [DEBUG-SKIP]
    };
  }

  function make_non_social_trial(stimulus, is_tutorial) {
    return {
      type: circleProbe,
      stimulus: stimulus,
      condition: "non_social",
      probe_count: 1,
      tutorial_mode: is_tutorial ? "feedback_only" : "none",
      // reveal_answer_in_feedback stays false (default) on purpose \u2014 see
      // the "Answer wording" section of the instructions doc for why.
      allow_skip_animation: debug_mode // [DEBUG-SKIP]
    };
  }

  /* -------------------------------------------------------------------
   * TASK BLOCKS
   * Blocked by task (not interleaved), per the advisor's note. Within a
   * block, trial order over `experimental_stimuli` should be randomized
   * once that list has more than one clip — jsPsych.randomization.shuffle
   * the array when building `timeline` below.
   * ------------------------------------------------------------------- */
  const social_block = {
    timeline: [
      social_instructions,
      make_social_trial(tutorial_stimulus, true),
      social_tutorial_done
    ].concat(experimental_stimuli.map((s) => make_social_trial(s, false)))
  };

  const non_social_block = {
    timeline: [
      non_social_instructions,
      make_non_social_trial(tutorial_stimulus, true),
      non_social_tutorial_done
    ].concat(experimental_stimuli.map((s) => make_non_social_trial(s, false)))
  };

  /* Half of participants get Social first, half get Non-social first
   * (coin flip per participant, not a fixed order). task_order is
   * attached to every row jsPsych records, so the counterbalance can be
   * checked/analyzed later without re-deriving it from trial order. */
  const social_first = Math.random() < 0.5;
  jsPsych.data.addProperties({ task_order: social_first ? "social_first" : "non_social_first" });
  const task_blocks = social_first
    ? [social_block, non_social_block]
    : [non_social_block, social_block];

  /* define experiment timeline */
  const timeline = [
    {
      type: jsPsychPreload,
      images: preload_images
    },
    {
      type: consent, // CoLab custom plugin
      data: { screen: "consent" }
    },
    {
      type: jsPsychFullscreen,
      data: { screen: "fullscreen" }
    }
  ].concat(task_blocks, [
    {
      type: post_survey, // CoLab custom plugin
      data: { screen: "post_survey" }
    }
  ]);

  /* start the experiment */
  jsPsych.run(timeline);


