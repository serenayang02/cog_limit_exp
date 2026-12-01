/**
 * stimuli-experimental-3agent-v1.js
 *
 * ONE experimental-trial stimulus (distinct from the tutorial clip in
 * stimuli-demo.js), designed and approved through back-and-forth review.
 * Kept in its own file on purpose, so it is easy to delete later: remove
 * this file, remove its <script> tag in index.html / index-demo.html, and
 * change the one line in exp-timeline.js / demo-timeline.js that assigns
 * `experimental_stimuli` back to whatever you want instead.
 *
 * UPDATED: canvas is now 1056x639 instead of 760x460 (base_radius stays
 * 25). This is the first of the 3/6/9-agent conditions moved to a single
 * shared canvas size, so the page will not resize between trials of
 * different agent counts once 6/9-agent are updated to match -- they are
 * NOT updated yet, so until then this one trial will briefly resize
 * relative to the others.
 *
 * Story: sky_blue (harm_other) drifts calmly nearby at the start (speed
 * ramps up gradually from a slow start -- about 115 to 225px/s -- rather
 * than snapping suddenly), then rushes in and attacks bluish_green
 * (seek_help) around t=2.2s. Afterward sky_blue wanders a wide, smooth
 * loop near its own corner rather than freezing in place. bluish_green
 * flees while bleeding, searching across a much larger span of the
 * canvas than the old 760x460 version allowed, before settling
 * edge-to-edge with orange (preserve_other) around t=8.6s; healing runs
 * t=8.9-10.2s. orange also wanders a wide loop near its own corner while
 * waiting, instead of sitting still. Afterward, bluish_green and orange
 * separate again so the frozen last frame does not show any two agents
 * adjacent. Every position relationship here, and every per-segment
 * speed, was checked in a Python script (not eyeballed): bounds, pairwise
 * distance across the whole timeline, the frozen final frame, and
 * segment-to-segment speed (to catch any sudden jerky jump) -- no two
 * agents ever get closer than the deliberate contact points (the
 * sky_blue / bluish_green attack at t=2.2s, and the bluish_green / orange
 * edge-to-edge touch at t=8.6-10.4s).
 */

var experimentalStimulus3v1 = {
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
      goal: "harm_other",
      keyframes: [
        [0.0, 230, 190],
        [0.2, 223.51, 212.29],
        [0.42, 271.13, 198.3],
        [1.7000000000000002, 415.04768097992064, 182.28967995916997],
        [2.2, 460.0086692690765, 180.4163054471218],
        [2.4000000000000004, 454.01387083052236, 180.6660887153949],
        [2.6, 463.0086692690765, 183.4163054471218],
        [2.8000000000000003, 434.0312093686753, 181.49869960963852],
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
        [2.2, 470, 180],
        [2.3000000000000003, 471.9982661461847, 179.91673891057565],
        [2.6, 485.98612916947764, 179.3339112846051],
        [2.8000000000000003, 499.97399219277054, 178.75108365863457],
        [3.1, 500, 280],
        [3.9, 440, 360],
        [4.7, 520, 420],
        [5.5, 460, 480],
        [6.3, 540, 460],
        [7.1, 620, 480],
        [8.6, 767.8606195156731, 401.6977778440511],
        [10.4, 767.8606195156731, 401.6977778440511],
        [12.0, 900, 260]
      ],
      damage_keyframes: [
        [0.0, 0.0],
        [2.1900000000000004, 0.0],
        [2.2, 0.55],
        [8.9, 0.55],
        [10.4, 0.05],
        [12.0, 0.02]
      ]
    },
    orange: {
      color: "#E69F00",
      color_name: "Orange",
      goal: "preserve_other",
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
      end: 2.8000000000000003
    }
  ],
  collision_lines: [
    {
      from: "sky_blue",
      to: "bluish_green",
      start: 2.1,
      end: 2.8000000000000003
    }
  ]
};
