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
   * real stimulus set once more clips exist at each agent-load level —
   * everything below (trial builders, blocks) already generalizes to a
   * list of stimuli, not just this one clip.
   * ------------------------------------------------------------------- */
  const tutorial_stimulus = demoStimulus3Agents;       // scripts/stimuli-demo.js
  const experimental_stimuli = [demoStimulus3Agents];  // TODO: real stimulus pool goes here

  /* ?debug in the URL (same convention already used below in on_finish)
   * also unlocks a "skip animation" button during playback, for anyone
   * testing the pipeline. It never appears for a real participant run. */
  const debug_mode = new URLSearchParams(window.location.search).has('debug');

  /* Short click sound on every probe ANSWER button (Seek Help / Give Help
   * / Harm Another, or a color swatch) \u2014 not on Continue, Skip, consent,
   * or any other button. Set to null to turn off. (A background-music
   * version of this was tried and removed as potentially distracting;
   * nothing related to it remains in plugin-circle-probe.js.) */
  const answer_click_sound = "audio/click_button_sound.mp3";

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

  /* -------------------------------------------------------------------
   * TRIAL BUILDERS
   * ------------------------------------------------------------------- */
  function make_social_trial(stimulus, is_tutorial) {
    return {
      type: circleProbe,
      stimulus: stimulus,
      condition: "social",
      goal_options: demoGoalOptions,
      probe_count: 3,
      tutorial_mode: is_tutorial ? "replay_until_correct" : "none",
      max_tutorial_rounds: 3,
      reveal_answer_in_feedback: is_tutorial,
      allow_skip_animation: debug_mode,
      click_sound_src: answer_click_sound
    };
  }

  function make_non_social_trial(stimulus, is_tutorial) {
    return {
      type: circleProbe,
      stimulus: stimulus,
      condition: "non_social",
      probe_count: 3,
      tutorial_mode: is_tutorial ? "feedback_only" : "none",
      // reveal_answer_in_feedback stays false (default) on purpose \u2014 see
      // the "Answer wording" section of the instructions doc for why.
      allow_skip_animation: debug_mode,
      click_sound_src: answer_click_sound
    };
  }

  /* -------------------------------------------------------------------
   * TASK BLOCKS
   * Blocked by task (not interleaved), per the advisor's note. Within a
   * block, trial order over `experimental_stimuli` should be randomized
   * once that list has more than one clip — jsPsych.randomization.shuffle
   * the array when building `timeline` below.
   * TODO: counterbalance which block (social vs non-social) comes first
   * across participants, once that's ready to implement; both blocks are
   * fixed social-then-non-social for now.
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

  /* define experiment timeline */
  const timeline = [
    {
      type: jsPsychPreload,
      images: preload_images
    },
    {
      type: consent // CoLab custom plugin
    },
    {
      type: jsPsychFullscreen
    },
    social_block,
    non_social_block,
    {
      type: post_survey // CoLab custom plugin
    }
];

  /* start the experiment */
  jsPsych.run(timeline);


