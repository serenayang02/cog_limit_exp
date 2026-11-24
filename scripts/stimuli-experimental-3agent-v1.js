/**
 * stimuli-experimental-3agent-v1.js
 *
 * ONE experimental-trial stimulus (distinct from the tutorial clip in
 * stimuli-demo.js), designed and approved through back-and-forth review.
 * Kept in its own file on purpose, so it's easy to delete later: remove
 * this file, remove its <script> tag in index.html / index-demo.html, and
 * change the one line in exp-timeline.js / demo-timeline.js that assigns
 * `experimental_stimuli` back to whatever you want instead.
 *
 * Story: sky_blue (harm_other) rushes in from a distance and attacks
 * bluish_green (seek_help) around t=3s, then keeps wandering nearby for
 * the rest of the clip rather than freezing in place once it retreats.
 * bluish_green flees while bleeding, searching (with some doubling-back)
 * for orange (preserve_other), who is also wandering a little rather than
 * sitting still. bluish_green finds and settles edge-to-edge with orange
 * around t=8.2s; healing runs t=9.0-10.5s. Afterward, bluish_green and
 * orange separate again (orange drifting back toward the middle of the
 * canvas) so the frozen last frame does NOT show any two agents adjacent
 * — that was an earlier version's flaw: a participant could guess the
 * seek/give pairing just from who's touching whom in the freeze frame,
 * without having watched the clip at all. Every position relationship
 * here, including this final dispersal, was verified frame-by-frame in a
 * Python check (not eyeballed): no two agents ever visually overlap
 * except at the deliberate sky_blue/bluish_green contact (t=3.0-3.6s)
 * and the intentional edge-to-edge touch between bluish_green and orange
 * (t\u22488.2-10.5s, before they separate).
 */

var experimentalStimulus3v1 = {
  stimulus_id: "n-3_scenario-02",
  duration: 12.0,
  fps: 20,
  canvas: { width: 760, height: 460 },
  background: "#13232e", // matches the original demo's dark background
  base_radius: 25,

  agents: {
    sky_blue: {
      color: "#56B4E9",
      color_name: "Sky Blue",
      goal: "harm_other",
      keyframes: [
        [0.0, 150, 140], [1.0, 220, 160], [2.0, 300, 185], [2.6, 355, 202],
        [2.9, 370, 209], [3.0, 374, 210], [3.2, 368, 206], [3.4, 376, 212],
        [3.6, 366, 205], [4.5, 290, 165], [5.5, 250, 145], [6.5, 225, 135],
        [8.0, 182, 162], [9.5, 212, 191], [11.0, 172, 152], [12.0, 196, 171]
      ]
    },
    bluish_green: {
      color: "#009E73",
      color_name: "Bluish Green",
      goal: "seek_help",
      keyframes: [
        [0.0, 380, 210], [2.9, 380, 210], [3.0, 382, 213], [3.4, 400, 225],
        [3.6, 420, 235], [4.1, 460, 255], [4.6, 495, 290], [5.1, 485, 320],
        [5.7, 530, 310], [6.3, 565, 335], [6.9, 545, 365], [7.4, 580, 355],
        [7.9, 610, 352], [8.4, 638.6, 330.6], [9.0, 644.6, 319.6],
        [10.5, 632.1, 332.1], [12.0, 690, 280]
      ],
      damage_keyframes: [
        [0.0, 0.0], [2.99, 0.0], [3.0, 0.55], [9.0, 0.55], [10.5, 0.1], [12.0, 0.03]
      ]
    },
    orange: {
      color: "#E69F00",
      color_name: "Orange",
      goal: "preserve_other",
      keyframes: [
        [0.0, 660, 370], [3.0, 690, 400], [6.0, 650, 410], [9.0, 680, 355],
        [10.5, 655, 380], [11.2, 540, 345], [12.0, 420, 270]
      ]
    }
  },

  scent_fragments: [
    {
      id: "trace_1",
      source_agent: "bluish_green",
      keyframes: [[3.9, 445, 250], [4.5, 480, 280], [5.1, 470, 310], [5.7, 510, 315], [6.3, 545, 340], [6.9, 535, 358]]
    },
    {
      id: "trace_2",
      source_agent: "bluish_green",
      keyframes: [[4.2, 460, 260], [4.8, 490, 295], [5.4, 480, 315], [6.0, 520, 320], [6.6, 555, 335], [7.2, 560, 352]]
    }
  ],

  bleeding_effects: [
    { agent: "bluish_green", times: [3.1, 3.6, 4.0, 4.4, 4.8, 5.2, 5.6, 6.0, 6.4, 6.8, 7.2, 7.6] }
  ],

  heal_windows: [{ agent: "bluish_green", start: 9.0, end: 10.5 }],
  attack_windows: [{ agent: "bluish_green", start: 3.0, end: 3.6 }],
  collision_lines: [{ from: "sky_blue", to: "bluish_green", start: 2.9, end: 3.6 }]
};
