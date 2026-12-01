/**
 * n6-scenario-01.js
 *
 * One experimental-trial stimulus for the 6-agent condition. One file
 * per stimulus, named to match stimulus_id directly. (This clip used to
 * be called n-6_scenario-02 / stimuli-experimental-6agent-v1.js; renamed
 * to scenario-01 since it is the first 6-agent clip in the new
 * per-stimulus-file scheme.)
 *
 * Canvas is 1056x639, base_radius 25 -- same shared size/scale as every
 * other stimulus now.
 *
 * Two independent, staggered stories sharing one canvas:
 *  - vermillion (harm_another) attacks sky_blue (seek_help) around t=2.1s;
 *    sky_blue flees and finds gray (heal) around t=8.1s, healed.
 *  - yellow (seek_help) starts already wounded and wanders from t=0; a
 *    scent trail drifts across to reddish_purple (harm_another), dormant
 *    (gentle idle drift only) until it arrives (~t=3.9s); yellow settles
 *    with bluish_green (heal) for healing around t=7.0s;
 *    reddish_purple attacks yellow late (~t=9.5s), interrupting the heal.
 *
 * Every agent drifts gently during idle stretches instead of freezing.
 * Both stories disperse their agents before the clip ends so the frozen
 * last frame never shows two agents adjacent. Every position
 * relationship and every per-segment speed was checked with a Python
 * script, not eyeballed.
 */

var stimulus_n6_scenario01 = {
  stimulus_id: "n-6_scenario-01",
  duration: 12.0,
  fps: 20,
  canvas: {
    width: 1056,
    height: 639
  },
  background: "#13232e",
  base_radius: 25,
  agents: {
    vermillion: {
      color: "#D55E00",
      color_name: "Vermillion",
      goal: "harm_another",
      keyframes: [
        [0.0, 220, 190],
        [0.30000000000000004, 220, 190],
        [1.6, 465.2729545384506, 214.52729545384506],
        [2.1, 510.0496280979001, 219.00496280979002],
        [2.3000000000000003, 504.0794049566402, 218.407940495664],
        [2.5, 513.0496280979, 222.00496280979002],
        [2.7, 484.1786611524404, 216.41786611524404],
        [3.4000000000000004, 340.0, 202.0],
        [4.4, 220, 190],
        [6.5, 238, 178],
        [9.0, 206, 200],
        [12.0, 220, 190]
      ]
    },
    sky_blue: {
      color: "#56B4E9",
      color_name: "Sky Blue",
      goal: "seek_help",
      keyframes: [
        [0.0, 520, 220],
        [2.1, 520, 220],
        [2.2, 521.99007438042, 220.199007438042],
        [2.5, 535.9205950433599, 221.592059504336],
        [2.7, 549.8511157062997, 222.98511157062995],
        [3.3, 470, 300],
        [4.1, 420, 350],
        [4.9, 460, 390],
        [5.7, 400, 420],
        [6.4, 340, 300],
        [7.1, 380, 330],
        [7.6, 364.9, 385.1],
        [8.1, 315.4, 434.6],
        [10.0, 315.4, 434.6],
        [10.8, 345.4, 404.6],
        [11.6, 395.4, 374.6],
        [12.0, 425.4, 364.6]
      ],
      damage_keyframes: [
        [0.0, 0.0],
        [2.0900000000000003, 0.0],
        [2.1, 0.55],
        [8.1, 0.55],
        [10.0, 0.06],
        [12.0, 0.03]
      ]
    },
    gray: {
      color: "#999999",
      color_name: "Gray",
      goal: "heal",
      keyframes: [
        [0.0, 280, 470],
        [2.0, 264, 480],
        [4.3, 294, 462],
        [6.5, 280, 470],
        [8.1, 280, 470],
        [10.0, 280, 470],
        [10.9, 340, 460],
        [11.7, 410, 455],
        [12.0, 440, 452]
      ]
    },
    reddish_purple: {
      color: "#CC79A7",
      color_name: "Reddish Purple",
      goal: "harm_another",
      keyframes: [
        [0.0, 930, 140],
        [1.5, 916, 150],
        [3.0, 940, 132],
        [3.9, 930, 140],
        [9.0, 852.3, 402.3],
        [9.5, 839.5, 445.4],
        [9.7, 841.2, 439.7],
        [9.9, 842.5, 448.4],
        [10.1, 846.9, 420.5],
        [11.1, 892.68, 266.0],
        [12.0, 930, 140]
      ]
    },
    yellow: {
      color: "#F0E442",
      color_name: "Yellow",
      goal: "seek_help",
      keyframes: [
        [0.0, 680, 190],
        [0.8, 705, 220],
        [1.8, 730, 260],
        [2.8, 700, 300],
        [3.8, 740, 330],
        [4.8, 690, 350],
        [5.8, 730, 370],
        [6.5, 776.1, 420.0],
        [7.0, 836.7, 455.0],
        [8.7, 836.7, 455.0],
        [9.49, 836.7, 455.0],
        [9.5, 838.7, 457.0],
        [9.8, 833.7, 453.0],
        [10.1, 837.7, 456.0],
        [10.7, 853.7, 397.5],
        [12.0, 873.6, 330.4]
      ],
      damage_keyframes: [
        [0.0, 0.45],
        [6.3, 0.45],
        [6.9, 0.45],
        [8.4, 0.2],
        [9.1, 0.2],
        [9.5, 0.65],
        [11.0, 0.3],
        [12.0, 0.26]
      ]
    },
    bluish_green: {
      color: "#009E73",
      color_name: "Bluish Green",
      goal: "heal",
      keyframes: [
        [0.0, 880, 480],
        [2.0, 894, 470],
        [4.5, 868, 488],
        [7.0, 880, 480],
        [8.7, 880, 480],
        [9.5, 880, 480],
        [10.3, 930, 500],
        [11.2, 950, 505],
        [12.0, 965, 508]
      ]
    }
  },
  scent_fragments: [
    {
      id: "p1_trace1",
      source_agent: "sky_blue",
      keyframes: [
        [3.4, 460, 310],
        [4.3, 430, 350],
        [5.2, 440, 365],
        [6.1, 400, 395],
        [7.0, 350, 410]
      ]
    },
    {
      id: "p1_trace2",
      source_agent: "sky_blue",
      keyframes: [
        [3.8, 450, 335],
        [4.67, 435, 360],
        [5.55, 400, 390],
        [6.42, 410, 395],
        [7.3, 310, 425]
      ]
    },
    {
      id: "p2_attractor1",
      source_agent: "yellow",
      keyframes: [
        [0.6, 700, 220],
        [1.6, 780, 190],
        [2.6, 860, 160],
        [3.6, 920, 142]
      ]
    },
    {
      id: "p2_attractor2",
      source_agent: "yellow",
      keyframes: [
        [0.9, 710, 230],
        [1.9, 790, 200],
        [2.9, 870, 168],
        [3.9, 925, 145]
      ]
    }
  ],
  bleeding_effects: [
    {
      agent: "sky_blue",
      times: [2.2, 2.6, 3.1, 3.6, 4.1, 4.6, 5.1, 5.6, 6.1, 6.6, 7.1]
    },
    {
      agent: "yellow",
      times: [1.0, 1.8, 2.6, 3.4, 4.2, 5.0, 5.8, 9.75, 10.1, 10.45, 10.8, 11.15]
    }
  ],
  heal_windows: [
    {
      agent: "sky_blue",
      start: 8.1,
      end: 9.9
    },
    {
      agent: "yellow",
      start: 7.2,
      end: 8.6
    },
    {
      agent: "yellow",
      start: 9.9,
      end: 11.6
    }
  ],
  attack_windows: [
    {
      agent: "sky_blue",
      start: 2.1,
      end: 2.7
    },
    {
      agent: "yellow",
      start: 9.5,
      end: 9.8
    }
  ],
  collision_lines: [
    {
      from: "vermillion",
      to: "sky_blue",
      start: 2.0,
      end: 2.7
    },
    {
      from: "reddish_purple",
      to: "yellow",
      start: 9.4,
      end: 9.8
    }
  ]
};
