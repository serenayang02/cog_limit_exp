/**
 * stimuli-experimental-6agent-v1.js
 *
 * Second experimental-trial stimulus, 6 agents, designed and approved
 * through back-and-forth review. Kept in its own file on purpose, same as
 * stimuli-experimental-3agent-v1.js: to delete/replace later, remove this
 * file, remove its <script> tag in index.html / index-demo.html, and
 * remove it from the `experimental_stimuli` array in exp-timeline.js /
 * demo-timeline.js.
 *
 * Two independent, staggered stories (not two copies of the same
 * template) sharing one canvas:
 *
 *  - Left (vermillion / sky_blue / gray): the ordinary attack-then-flee
 *    story also used for the 3-agent clip. vermillion rushes in from far
 *    away and attacks sky_blue (~t=2.1s); sky_blue flees and searches,
 *    finds gray (~t=7.6s), and is healed.
 *
 *  - Right (reddish_purple / yellow / bluish_green): a different
 *    causal order. yellow starts the clip already wounded (no on-screen
 *    attack) and searches for help from t=0. Two scent-fragment
 *    particles drift all the way across the canvas from yellow's early
 *    position to reddish_purple's position, which stays completely
 *    still until they arrive (~t=3.9s) — only then does reddish_purple
 *    start moving, tracking yellow down and attacking it late
 *    (~t=9.5s), interrupting the healing bluish_green had just started.
 *
 * Both stories disperse their agents to different positions before the
 * clip ends, specifically so the frozen last frame never shows any two
 * agents adjacent — every pairwise distance, at every moment, was
 * checked with a Python script (not eyeballed): intentional contact
 * (an attack, or a helper/seeker meeting edge-to-edge) is the only time
 * two agents get closer than twice the circle radius, and the final
 * frame's closest pair is ~51px apart, well clear of that.
 *
 * Colors are 6 of the 9 Okabe-Ito-extended palette colors (see
 * stimuli-demo.js): vermillion, sky_blue, gray, reddish_purple, yellow,
 * bluish_green. (gray replaces what was originally "orange" here —
 * orange and vermillion read as too similar; reddish_purple is used
 * instead of "blue" for the same reason relative to sky_blue.)
 */

var experimentalStimulus6v1 = {
  stimulus_id: "n-6_scenario-02",
  duration: 12.0,
  fps: 20,
  canvas: { width: 760, height: 460 },
  background: "#13232e",
  base_radius: 22,

  agents: {
    vermillion: {
      color: "#D55E00", color_name: "Vermillion", goal: "harm_other",
      keyframes: [
        [0.0,60,80],[0.3,60,80],[1.6,242.4,133.2],[2.1,288.48,146.64],[2.3,282.72,144.96],
        [2.5,291.48,149.64],[2.7,261.6,138.8],[3.4,144.0,104.5],[4.4,60,80],[12.0,60,80]
      ]
    },
    sky_blue: {
      color: "#56B4E9", color_name: "Sky Blue", goal: "seek_help",
      keyframes: [
        [0.0,300,150],[2.1,300,150],[2.2,301.92,150.56],[2.5,317.28,155.04],[2.7,330.72,158.96],
        [3.3,330,230],[4.0,300,265],[4.6,320,255],[5.3,280,300],[6.0,300,290],
        [7.6,124.76,373.96],[10.0,124.76,373.96],
        [10.8,160,340],[11.6,210,300],[12.0,235,285]
      ],
      damage_keyframes: [[0.0,0.0],[2.09,0.0],[2.1,0.55],[7.9,0.55],[9.8,0.08],[12.0,0.03]]
    },
    gray: {
      color: "#999999", color_name: "Gray", goal: "preserve_other",
      keyframes: [
        [0.0,150,410],[3.0,168,416],[6.0,140,420],[7.6,150,410],[9.0,150,410],
        [10.2,250,425],[11.1,320,410],[12.0,380,400]
      ]
    },
    reddish_purple: {
      color: "#CC79A7", color_name: "Reddish Purple", goal: "harm_other",
      keyframes: [
        [0.0,700,90],[3.9,700,90],[5.5,600,220],[7.0,660,330],[9.0,648,345],
        [9.5,606.96,360.76],[9.6,612.96,366.76],[9.7,604.96,358.76],
        [10.3,600,310],[11.2,560,260],[12.0,540,230]
      ]
    },
    yellow: {
      color: "#F0E442", color_name: "Yellow", goal: "seek_help",
      keyframes: [
        [0.0,460,150],[0.8,470,175],[1.8,490,205],[2.8,470,245],[3.8,500,270],
        [4.8,460,300],[5.8,490,320],[6.5,613.96,384.76],[9.0,613.96,384.76],
        [9.5,619.96,372.76],[9.6,625.96,378.76],[9.7,617.96,370.76],
        [9.8,690,330],[12.0,720,300]
      ],
      damage_keyframes: [
        [0.0,0.0],[0.5,0.45],[6.3,0.45],[6.6,0.45],[8.5,0.22],[9.3,0.22],
        [9.6,0.68],[11.0,0.35],[12.0,0.3]
      ]
    },
    bluish_green: {
      color: "#009E73", color_name: "Bluish Green", goal: "preserve_other",
      keyframes: [
        [0.0,650,410],[3.0,668,416],[6.0,640,420],[6.5,650,410],[9.7,650,410],
        [10.5,670,390],[11.4,690,370],[12.0,710,350]
      ]
    }
  },

  scent_fragments: [
    { id: "p1_trace1", source_agent: "sky_blue",
      keyframes: [[3.4,330.2,206.3],[4.3,308.6,255.0],[5.2,314.3,261.4],[6.1,288.6,295.7],[7.0,245.2,316.2]] },
    { id: "p1_trace2", source_agent: "sky_blue",
      keyframes: [[3.8,321.4,240.0],[4.67,310.8,259.6],[5.55,285.7,293.6],[6.42,291.8,293.9],[7.3,196.0,339.9]] },
    // these two drift all the way to reddish_purple's position, waking it up
    { id: "p2_attractor1", source_agent: "yellow",
      keyframes: [[0.6,440,180],[1.6,520,150],[2.6,600,120],[3.6,675,95]] },
    { id: "p2_attractor2", source_agent: "yellow",
      keyframes: [[0.9,450,190],[1.9,530,160],[2.9,610,128],[3.9,678,98]] }
  ],

  bleeding_effects: [
    { agent: "sky_blue", times: [2.2,2.6,3.1,3.6,4.1,4.6,5.1,5.6,6.1,6.6,7.1] },
    { agent: "yellow", times: [1.0,1.8,2.6,3.4,4.2,5.0,5.8,9.75,10.1,10.45,10.8,11.15] }
  ],

  heal_windows: [
    { agent: "sky_blue", start: 7.9, end: 9.8 },
    { agent: "yellow", start: 6.7, end: 8.4 },
    { agent: "yellow", start: 9.9, end: 11.7 }
  ],
  attack_windows: [
    { agent: "sky_blue", start: 2.1, end: 2.7 },
    { agent: "yellow", start: 9.45, end: 9.8 }
  ],
  collision_lines: [
    { from: "vermillion", to: "sky_blue", start: 2.0, end: 2.7 },
    { from: "reddish_purple", to: "yellow", start: 9.4, end: 9.8 }
  ]
};
