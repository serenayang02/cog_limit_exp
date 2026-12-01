/**
 * n3-scenario-01-tutorial.js
 *
 * The tutorial clip, shared by both Social and Non-social phases (same
 * data, different `condition` param at trial time). One file per
 * stimulus, named to match stimulus_id directly.
 *
 * Canvas is 1056x639, base_radius 25 -- the shared size/scale now used
 * across every stimulus regardless of agent count, so the page does not
 * resize between trials.
 *
 * Story: orange (seek_help) starts already wounded (no on-screen attack
 * explains the first wound) and settles edge-to-edge with sky_blue
 * (heal) for healing around t=3.6s. Orange's bleeding leaves a
 * scent trail that drifts across the canvas toward rose (harm_another),
 * which stays dormant (gentle idle drift only) until the trail arrives
 * (~t=6.6-7.1s), then rushes in and attacks orange late (~t=8.6s),
 * interrupting the moment. Afterward sky_blue and orange both disperse so
 * the frozen last frame does not show any two agents adjacent. Every
 * position relationship and every per-segment speed (to catch jerky
 * jumps) was checked with a Python script, not eyeballed.
 */

var stimulus_n3_scenario01_tutorial = {
  stimulus_id: "n-3_scenario-01",
  duration: 12.0,
  fps: 20,
  canvas: {
    width: 1056,
    height: 639
  },
  background: "#13232e",
  base_radius: 25,
  agents: {
    orange: {
      color: "#e9a07a",
      color_name: "Orange",
      goal: "seek_help",
      keyframes: [
        [0.0, 700, 210],
        [1.6, 600, 240],
        [2.6, 480, 265],
        [3.1, 428.8, 249.3],
        [3.6, 365.3, 278.9],
        [8.59, 365.3, 278.9],
        [8.6, 367.3, 280.9],
        [8.9, 362.3, 276.9],
        [9.2, 366.3, 279.9],
        [9.6, 400.0, 298.8],
        [12.0, 426.0, 313.8]
      ],
      damage_keyframes: [
        [0.0, 0.55],
        [2.5, 0.55],
        [3.6, 0.55],
        [5.4, 0.0],
        [8.59, 0.0],
        [8.6, 0.55],
        [12.0, 0.5]
      ]
    },
    sky_blue: {
      color: "#79b6e0",
      color_name: "Sky Blue",
      goal: "heal",
      keyframes: [
        [0.0, 320, 300],
        [1.3, 302, 312],
        [2.5, 330, 292],
        [3.6, 320, 300],
        [6.0, 320, 300],
        [7.0, 310, 315],
        [8.0, 230, 355],
        [9.0, 160, 330],
        [12.0, 150, 280]
      ]
    },
    rose: {
      color: "#cf6c7f",
      color_name: "Rose",
      goal: "harm_another",
      keyframes: [
        [0.0, 680, 460],
        [1.6, 665, 448],
        [3.2, 695, 442],
        [4.8, 670, 468],
        [6.6, 680, 460],
        [8.1, 413.0, 306.3],
        [8.6, 374.0, 283.9],
        [8.799999999999999, 379.2, 286.9],
        [9.0, 377.0, 286.9],
        [9.2, 396.5, 296.8],
        [10.2, 554.1, 387.5],
        [11.399999999999999, 680, 460],
        [12.0, 670, 452]
      ]
    }
  },
  scent_fragments: [
    {
      id: "trace_1",
      source_agent: "orange",
      keyframes: [
        [1.35, 660, 225],
        [3.0, 600, 290],
        [4.6, 630, 360],
        [5.9, 660, 420],
        [6.5, 672, 440],
        [7.1, 680, 455]
      ]
    },
    {
      id: "trace_2",
      source_agent: "orange",
      keyframes: [
        [2.3, 640, 245],
        [3.6, 595, 305],
        [5.25, 620, 375],
        [6.1, 650, 415],
        [6.65, 668, 435],
        [7.1, 678, 452]
      ]
    }
  ],
  bleeding_effects: [
    {
      agent: "orange",
      times: [0.35, 0.8, 1.7, 2.6, 3.05, 3.45, 8.75, 9.05, 9.32, 9.6, 9.88, 10.16, 10.44, 10.72, 11.0, 11.28]
    }
  ],
  heal_windows: [
    {
      agent: "orange",
      start: 3.6,
      end: 5.4
    }
  ],
  attack_windows: [
    {
      agent: "orange",
      start: 8.6,
      end: 10.3
    }
  ],
  collision_lines: [
    {
      from: "rose",
      to: "orange",
      start: 8.25,
      end: 8.7
    }
  ]
};
