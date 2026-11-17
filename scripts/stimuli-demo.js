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
 */

var demoStimulus3Agents = {
  stimulus_id: "micro_007_demo_3agent",
  duration: 12.0,
  fps: 20,
  canvas: { width: 760, height: 460 },
  background: "#13232e",
  base_radius: 25,

  agents: {
    A: {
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
    B: {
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
    C: {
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
      source_agent: "A",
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
      source_agent: "A",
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
      agent: "A",
      times: [
        0.35, 0.8, 1.7, 2.6, 3.05, 3.45,
        9.15, 9.45, 9.72, 10.0, 10.28, 10.56, 10.84, 11.12, 11.4, 11.68
      ]
    }
  ],

  heal_windows: [{ agent: "A", start: 3.6, end: 5.4 }],
  attack_windows: [{ agent: "A", start: 9.1, end: 10.8 }],
  collision_lines: [{ from: "C", to: "B", start: 8.75, end: 9.2 }]
};

// Default wording for the Social task's 3 goal categories.
// PLACEHOLDER TEXT — see the shared instructions doc; this is passed into
// the plugin as a parameter, so editing copy never requires touching
// plugin-circle-probe.js.
var demoGoalOptions = {
  seek_help: "Seek Help",
  preserve_other: "Give Help",
  harm_other: "Harm Another"
};
