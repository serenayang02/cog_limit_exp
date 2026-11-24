/**
 * stimuli-demo.js
 *
 * Ported from demo_social.py / demo_non_social.py.
 *
 * This is ONE stimulus clip (3 agents) used as a shared prototype asset:
 * the exact same keyframe data drives BOTH the Social (goal) task and the
 * Non-social (color) task — only the probe plugin's `condition` parameter
 * changes how it is frozen, colored, and queried.
 *
 * IMPORTANT — this object is written to be generic, not specific to 3
 * agents. When you design new clips at higher agent loads (4/6/8/10),
 * just add more entries to `agents` (and optionally more effect windows);
 * nothing in plugin-circle-probe.js is hard-coded to "3 agents" or to
 * "agent A always bleeds".
 *
 * Schema:
 *   agents[id] = {
 *     color:        hex string shown in the Social task and in freeze frame
 *     color_name:   human label shown as a Non-social answer option
 *     goal:         one of the keys in goal_options — the correct answer
 *                   for the Social task
 *     keyframes:    [ [t, x, y], ... ]  piecewise-linear position path
 *     damage_keyframes (optional): [ [t, damage_0_to_1], ... ] piecewise-
 *                   linear "injury" overlay, purely cosmetic, removed at
 *                   freeze frame regardless of condition
 *   }
 *
 *   scent_fragments (optional): drifting particles, cosmetic only
 *   bleeding_effects (optional): small dots that appear near an agent
 *   heal_windows / attack_windows (optional): cosmetic sparkle overlays
 *   collision_lines (optional): a dashed line drawn between two agents
 *     during a time window
 *
 * Agent ids (the `agents` object's keys) are plain color names (e.g.
 * "orange", "sky_blue"), not task-prefixed and not arbitrary letters —
 * these ids are what ends up in the recorded data's target_agent field,
 * and since the same clip can be shown in either task across different
 * participants (per the counterbalancing design), an id can't bake in
 * which task it was shown under.
 *
 * stimulus_id follows the "n-[group size]_scenario-[unique number]"
 * convention: this clip is the 3-agent group size's first scenario.
 */

var demoStimulus3Agents = {
  stimulus_id: "n-3_scenario-01",
  duration: 12.0,
  fps: 20,
  canvas: { width: 760, height: 460 },
  // Reverted back to the original dark background, matching the first
  // demo's look. (A light background was tried for a bit, for the
  // Okabe-Ito black/gray contrast question raised earlier — but neither
  // this tutorial clip nor the current experimental one actually uses
  // black or gray, so that concern doesn't apply here; it only matters
  // once a 6- or 9-agent stimulus using those colors gets built.)
  background: "#13232e",
  base_radius: 25,

  agents: {
    orange: {
      color: "#e9a07a",
      color_name: "Orange",
      goal: "seek_help",
      keyframes: [
        [0.0, 210, 265],
        [1.6, 255, 250],
        [3.1, 300, 236],
        [3.6, 310, 232],
        [4.0, 313, 231],
        [5.4, 314, 231],
        [7.8, 315, 231],
        [8.8, 323, 230],
        [9.4, 330, 232],
        [10.0, 339, 236],
        [11.0, 350, 242],
        [12.0, 358, 246]
      ],
      // Flat at 0.55 until 3.6, linear decay to 0 by 5.4, flat 0 until
      // 9.1, sudden jump to 0.36 (a "bite"), then linear up to a 0.76 cap.
      damage_keyframes: [
        [0.0, 0.55],
        [3.6, 0.55],
        [5.4, 0.0],
        [9.0999, 0.0],
        [9.1, 0.36],
        [11.957, 0.76],
        [12.0, 0.76]
      ]
    },
    sky_blue: {
      color: "#79b6e0",
      color_name: "Sky Blue",
      goal: "preserve_other",
      keyframes: [
        [0.0, 425, 225],
        [1.6, 412, 226],
        [3.1, 380, 228],
        [3.6, 362, 230],
        [4.0, 363, 229],
        [5.4, 363, 229],
        [7.8, 365, 229],
        [8.4, 365, 229],
        [8.9, 390, 218],
        [9.3, 446, 194],
        [10.0, 470, 184],
        [12.0, 480, 182]
      ]
    },
    rose: {
      color: "#cf6c7f",
      color_name: "Rose",
      goal: "harm_other",
      keyframes: [
        [0.0, 650, 330],
        [6.30, 650, 330],
        [6.60, 638, 326],
        [6.85, 633, 323],
        [7.40, 560, 295],
        [8.2, 452, 238],
        [8.8, 386, 226],
        [9.1, 363, 235],
        [9.45, 382, 217],
        [9.8, 369, 240],
        [10.15, 388, 219],
        [10.5, 370, 246],
        [11.2, 390, 258],
        [12.0, 455, 290]
      ]
    }
  },

  scent_fragments: [
    {
      id: "trace_1",
      source_agent: "orange",
      keyframes: [
        [1.35, 275, 250],
        [3.0, 375, 267],
        [4.6, 490, 294],
        [5.9, 599, 322],
        [6.5, 646, 343],
        [7.1, 711, 351]
      ]
    },
    {
      id: "trace_2",
      source_agent: "orange",
      keyframes: [
        [2.3, 297, 248],
        [3.6, 388, 265],
        [5.25, 530, 302],
        [6.1, 609, 323],
        [6.65, 659, 345],
        [7.1, 710, 357]
      ]
    }
  ],

  bleeding_effects: [
    {
      agent: "orange",
      times: [
        0.35, 0.8, 1.7, 2.6, 3.05, 3.45,
        9.15, 9.45, 9.72, 10.0, 10.28, 10.56, 10.84, 11.12, 11.4, 11.68
      ]
    }
  ],

  heal_windows: [{ agent: "orange", start: 3.6, end: 5.4 }],
  attack_windows: [{ agent: "orange", start: 9.1, end: 10.8 }],
  collision_lines: [{ from: "rose", to: "sky_blue", start: 8.75, end: 9.2 }]
};

// Default wording for the Social task's 3 goal categories.
// PLACEHOLDER TEXT — see the shared instructions doc; this is passed into
// the plugin as a parameter, so editing copy never requires touching
// plugin-circle-probe.js.
// Order here IS the fixed on-screen left-to-right button order for the
// Social task (plugin-circle-probe.js no longer randomizes Social option
// order \u2014 see the "Answer wording" note about this). Reorder these keys
// to change which button sits where; nothing else needs to change.
var demoGoalOptions = {
  harm_other: "Harm Another",
  seek_help: "Seek Help",
  preserve_other: "Give Help"
};

// ---------------------------------------------------------------------
// Reference palette for future stimulus development (3/6/9-agent clips
// each get their own color series, per the design doc). The original
// Okabe & Ito (2008) colorblind-safe palette has 8 colors (black + 7
// chromatic); extending it to 9 by adding a neutral gray (#999999) is
// R's own established convention since base R 4.0 (grDevices::palette.
// colors(9, "Okabe-Ito")) — not a one-off color picked for this project.
//
// NOT wired into demoStimulus3Agents above (that's still just 3 of
// these colors) — this is here for when the 6- and 9-agent clips get
// built. Two things to check before using black/gray as an agent color
// on THIS canvas specifically: the background is dark (#13232e), so
// black could be very hard to see against it, and the Non-social task
// turns every circle a mid-gray (#a8a8a8) at freeze time — worth
// confirming in pilot that a gray *identity* color doesn't get confused
// with that frozen-gray state in the answer swatches.
var okabeItoExtended9 = {
  black: "#000000",
  orange: "#E69F00",
  sky_blue: "#56B4E9",
  bluish_green: "#009E73",
  yellow: "#F0E442",
  blue: "#0072B2",
  vermillion: "#D55E00",
  reddish_purple: "#CC79A7",
  gray: "#999999"
};
