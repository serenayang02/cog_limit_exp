/**
 * n3-scenario-02.js
 *
 * One experimental-trial stimulus for the 3-agent condition. One file
 * per stimulus, named to match stimulus_id directly.
 *
 * Canvas is 1056x639, base_radius 25 -- the shared size/scale now used
 * across every stimulus regardless of agent count.
 *
 * Story: sky_blue (harm_another) drifts gently at the start (speed ramps
 * up smoothly, no sudden jumps), then rushes in and attacks bluish_green
 * (seek_help) around t=2.2s, afterward wandering a wide loop near its
 * own corner rather than freezing. bluish_green flees while bleeding,
 * searching across the canvas, before settling edge-to-edge with orange
 * (heal) around t=8.6s; healing runs t=8.9-10.2s. orange also
 * wanders a wide loop near its own corner while waiting. Afterward,
 * bluish_green and orange separate again so the frozen last frame does
 * not show any two agents adjacent. Every position relationship and
 * every per-segment speed was checked with a Python script.
 */

var stimulus_n3_scenario02 = {
  stimulus_id: "n-3_scenario-02",
  duration: 12.0,
  fps: 20,
  canvas: {
    width: 1056,
    height: 639
  },
  background: "#13232e",
  base_radius: 25,
  agents: {
    sky_blue: {
      color: "#56B4E9",
      color_name: "Sky Blue",
      goal: "harm_another",
      keyframes: [
        [0.0, 230, 190],
        [0.2, 223.51, 212.29],
        [0.42, 271.13, 198.3],
        [1.7, 415.05, 182.29],
        [2.2, 460.01, 180.42],
        [2.4, 454.01, 180.67],
        [2.6, 463.01, 183.42],
        [2.8, 434.03, 181.5],
        [3.5, 326.0, 186.0],
        [4.4, 230, 190],
        [5.68, 299.75, 320.82],
        [6.87, 212.17, 319.88],
        [8.05, 131.84, 249.84],
        [9.23, 91.46, 147.96],
        [10.42, 107.46, 68.44],
        [12.0, 230, 190]
      ]
    },
    bluish_green: {
      color: "#009E73",
      color_name: "Bluish Green",
      goal: "seek_help",
      keyframes: [
        [0.0, 470, 180],
        [0.9, 455, 192],
        [1.6, 480, 170],
        [2.2, 470, 180],
        [2.3, 471.998, 179.917],
        [2.6, 485.986, 179.334],
        [2.8, 499.974, 178.751],
        [3.1, 500, 280],
        [3.9, 440, 360],
        [4.7, 520, 420],
        [5.5, 460, 480],
        [6.3, 540, 460],
        [7.1, 620, 480],
        [8.6, 767.861, 401.698],
        [10.4, 767.861, 401.698],
        [12.0, 900, 260]
      ],
      damage_keyframes: [
        [0.0, 0.0],
        [2.19, 0.0],
        [2.2, 0.55],
        [8.9, 0.55],
        [10.4, 0.05],
        [12.0, 0.02]
      ]
    },
    orange: {
      color: "#E69F00",
      color_name: "Orange",
      goal: "heal",
      keyframes: [
        [0.0, 800, 440],
        [1.47, 864.77, 561.48],
        [2.63, 783.44, 560.61],
        [3.8, 708.85, 495.56],
        [4.97, 671.36, 400.96],
        [6.13, 686.21, 327.13],
        [7.6, 800, 440],
        [10.4, 800, 440],
        [12.0, 680, 540]
      ]
    }
  },
  scent_fragments: [

  ],
  bleeding_effects: [
    {
      agent: "bluish_green",
      times: [2.3, 2.9, 3.5, 4.1, 4.7, 5.3, 5.9, 6.5, 7.1, 7.7, 8.3]
    }
  ],
  heal_windows: [
    {
      agent: "bluish_green",
      start: 8.9,
      end: 10.2
    }
  ],
  attack_windows: [
    {
      agent: "bluish_green",
      start: 2.2,
      end: 2.8
    }
  ],
  collision_lines: [
    {
      from: "sky_blue",
      to: "bluish_green",
      start: 2.1,
      end: 2.8
    }
  ]
};
