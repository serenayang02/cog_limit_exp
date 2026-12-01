/* Default wording for the Social task's 3 goal categories. Used by
 * make_social_trial() below. Order here IS the fixed on-screen
 * left-to-right button order. This used to live in the old
 * scripts/stimuli-demo.js (removed when stimuli moved into
 * scripts/stimuli/); kept here now since it's shared UI config, not
 * stimulus data, so it doesn't belong in any one stimulus file. */
var demoGoalOptions = {
  seek_help: "Seek Help",
  harm_another: "Harm Another",
  heal: "Heal"
};

/* global vars (needed to advance past instructions) */
var check_score = 0;
var total_bonus = 0;
var total_correct = 0;

/* $ paid per correctly-answered experimental (non-tutorial) trial.
 * PLACEHOLDER RATE — set this to whatever per-correct bonus you actually
 * want to pay; nothing else needs to change if you adjust it later. */
const BONUS_PER_CORRECT = 0.02;

/* initialize jsPsych */
var jsPsych = initJsPsych({
    on_finish: function() {
      console.log('Done with the task!')
      // Submit data
      var urlParams = parseURLParams(window.location.href);

      /* total_correct counts only real experimental trials (is_tutorial:0)
       * that were answered correctly — practice/tutorial answers don't
       * count toward the bonus. total_bonus is derived from it so the
       * only thing you'd ever need to change later is BONUS_PER_CORRECT
       * above, not this counting logic. */
      total_correct = jsPsych.data.get().filter({ is_tutorial: 0, correct: 1 }).count();
      total_bonus = total_correct * BONUS_PER_CORRECT;

      data = {
        worker: (urlParams.workerId === undefined)? '' : urlParams.assignmentId[0],
        assignment: (urlParams.assignmentId === undefined)? '' : urlParams.assignmentId[0],
        hit: (urlParams.hitId === undefined)? '' : urlParams.hitId[0],
        timestamp: Date.now(),
        version: 'Tracking Multiple Minds: Agent Load x Task Type (prototype)',
        total_correct: total_correct,
        total_bonus: total_bonus,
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
   * PROTOTYPE: a single 3-agent clip (from scripts/stimuli/n3-scenario-01-tutorial.js), reused for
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
  const tutorial_stimulus = stimulus_n3_scenario01_tutorial;       // scripts/stimuli/n3-scenario-01-tutorial.js — unchanged, still the tutorial clip
  // Real experimental scenarios designed so far (scripts/stimuli/*.js).
  // Easy to delete/replace later: remove an entry here (and its <script>
  // tag) to drop a scenario; add more entries once 9-agent ones exist too.
  const experimental_stimuli = [stimulus_n3_scenario02, stimulus_n6_scenario01];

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
      "<div class='cp-instructions'>" +
      "<h2>What was each circle trying to do?</h2>" +
      "<p>Watch the clip. Each circle has its own goal throughout the clip.</p>" +
      "<p>After the clip ends, one circle at a time will be outlined in white.</p>" +
      "<p>For each outlined circle, choose what you think it was trying to do: " +
      "<strong>Seek Help</strong>, <strong>Harm Another</strong>, or <strong>Heal</strong>.</p>" +
      "<p>First you'll try a short practice clip with feedback, so you can check your " +
      "understanding.</p>" +
      "<p>Then you'll move on to the real clips. <strong>The more you answer correctly, " +
      "the bigger your bonus</strong> — so take your time and watch each clip closely.</p>" +
      "</div>",
    choices: debug_mode ? ["Start practice", "Skip (debug)"] : ["Start practice"], // [DEBUG-SKIP]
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
        "<div class='cp-instructions'>" +
        "<h2>" + (passed ? "Nice work." : "Thanks for trying that.") + "</h2>" +
        "<p>" + body + "</p></div>"
      );
    },
    choices: debug_mode ? ["Continue", "Skip (debug)"] : ["Continue"], // [DEBUG-SKIP]
    data: { screen: "social_tutorial_done" }
  };

  const non_social_instructions = {
    type: jsPsychHtmlButtonResponse,
    stimulus:
      "<div class='cp-instructions'>" +
      "<h2>What color was each circle?</h2>" +
      "<p>You'll watch short clips of circles moving around the screen. In this task, " +
      "it's each circle's <strong>original color</strong> that matters.</p>" +
      "<p>After each clip ends, every circle will turn gray.</p>" +
      "<p>One circle at a time will be outlined in white. For each outlined circle, " +
      "choose its original color from three options.</p>" +
      "<p>First, a short practice clip with feedback, so you can check your " +
      "understanding.</p>" +
      "<p>Then the real clips. <strong>The more you answer correctly, the bigger your " +
      "bonus</strong> — so take your time and watch each clip closely.</p>" +
      "</div>",
    choices: debug_mode ? ["Start practice", "Skip (debug)"] : ["Start practice"], // [DEBUG-SKIP]
    data: { screen: "non_social_instructions" }
  };

  const non_social_tutorial_done = {
    type: jsPsychHtmlButtonResponse,
    stimulus:
      "<div class='cp-instructions'>" +
      "<h2>Nice work.</h2>" +
      "<p>Now a couple of real clips, without feedback.</p>" +
      "</div>",
    choices: debug_mode ? ["Continue", "Skip (debug)"] : ["Continue"], // [DEBUG-SKIP]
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
      allow_skip_animation: debug_mode, // [DEBUG-SKIP]
      allow_skip_trial: debug_mode // [DEBUG-SKIP]
    };
  }

  function make_non_social_trial(stimulus, is_tutorial) {
    return {
      type: circleProbe,
      stimulus: stimulus,
      condition: "non_social",
      probe_count: is_tutorial ? 3 : 1,
      tutorial_mode: is_tutorial ? "replay_until_correct" : "none",
      max_tutorial_rounds: 3,
      // reveal_answer_in_feedback stays false (default) on purpose \u2014 see
      // the "Answer wording" section of the instructions doc for why.
      allow_skip_animation: debug_mode, // [DEBUG-SKIP]
      allow_skip_trial: debug_mode // [DEBUG-SKIP]
    };
  }

  /* -------------------------------------------------------------------
   * TASK BLOCKS
   * Blocked by task (not interleaved), per the advisor's note. Within a
   * block, trial order over `experimental_stimuli` is randomized — e.g.
   * a 3-agent clip, then a 9-agent clip, then back to 6-agent, not
   * grouped by agent count — so every clip still gets played exactly
   * once per block, just in a shuffled order. The two blocks shuffle
   * independently, so the same participant can see a different order in
   * Social than in Non-social.
   * ------------------------------------------------------------------- */
  const social_block = {
    timeline: [
      social_instructions,
      make_social_trial(tutorial_stimulus, true),
      social_tutorial_done
    ].concat(jsPsych.randomization.shuffle(experimental_stimuli).map((s) => make_social_trial(s, false)))
  };

  const non_social_block = {
    timeline: [
      non_social_instructions,
      make_non_social_trial(tutorial_stimulus, true),
      non_social_tutorial_done
    ].concat(jsPsych.randomization.shuffle(experimental_stimuli).map((s) => make_non_social_trial(s, false)))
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


