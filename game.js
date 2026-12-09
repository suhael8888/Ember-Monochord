/* ============================================================================
 * CINDER-HEARTH MONOCHORD — Master the Rhythm of Fire
 * Complete 2D HTML5 Canvas Blacksmith Acoustic-Puzzle Game (10 Levels)
 * ============================================================================ */
(() => {
  "use strict";

  // --------------------------------------------------------------------------
  // CANVAS & CORE CONSTANTS
  // --------------------------------------------------------------------------
  const W = 960;
  const H = 600;
  const RATIO_TOLERANCE = 0.026; // Fair tolerance for exact string divisions
  const PLAYER_SPEED = 185;
  const BRIDGE_SPEED = 0.28;
  const BRIDGE_FINE_SPEED = 0.10;

  const GAME_STATES = {
    MENU: "MENU",
    HOWTO: "HOWTO",
    LEVELS: "LEVELS",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY"
  };

  // Precomputed reduced ratios a:b (a + b <= 8) for crisp live ratio display
  const KNOWN_RATIOS = [];
  (function buildKnownRatios() {
    const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
    for (let sum = 2; sum <= 8; sum++) {
      for (let a = 1; a < sum; a++) {
        const b = sum - a;
        if (gcd(a, b) === 1) {
          KNOWN_RATIOS.push({ a, b, t: a / sum, label: `${a}:${b}` });
        }
      }
    }
  })();

  // --------------------------------------------------------------------------
  // 10 HANDCRAFTED BLACKSMITH WORKSHOP LEVELS
  // --------------------------------------------------------------------------
  const LEVELS = [
    // LEVEL 1: BLACKSMITH TRAINING
    {
      id: 1,
      name: "Blacksmith Training",
      subtitle: "Slide bridges to divide vibrating strings and unlock the exit",
      tutorial: true,
      timeLimit: 90,
      strings: [
        { target: [1, 1], startT: 0.22 },
        { target: [1, 2], startT: 0.72 }
      ],
      belts: [
        { x: 145, y: 442, w: 660, h: 42, dir: 1, speed: 55 }
      ],
      furnaces: [
        { x: 480, y: 342, scale: 1.1 }
      ],
      drafts: []
    },

    // LEVEL 2: CINDER-HEARTH CHALLENGE
    {
      id: 2,
      name: "Cinder-Hearth Challenge",
      subtitle: "Every 3rd activation reverses conveyors! Dodge charcoal drafts",
      tutorial: false,
      timeLimit: 100,
      strings: [
        { target: [1, 2], startT: 0.76 },
        { target: [1, 3], startT: 0.65 },
        { target: [2, 3], startT: 0.18 }
      ],
      belts: [
        { x: 145, y: 392, w: 660, h: 40, dir: -1, speed: 95 },
        { x: 145, y: 492, w: 660, h: 40, dir: -1, speed: 195 } // Reverses to +1 on 3rd activation!
      ],
      furnaces: [
        { x: 260, y: 342, scale: 0.95 },
        { x: 700, y: 342, scale: 0.95 }
      ],
      drafts: [
        { type: "patrol", x1: 240, y1: 412, x2: 740, y2: 412, speed: 110, r: 21, phase: 0.0 },
        { type: "patrol", x1: 720, y1: 512, x2: 240, y2: 512, speed: 118, r: 21, phase: 1.3 }
      ]
    },

    // LEVEL 3: TWIN-BELLOWS FORGE
    {
      id: 3,
      name: "Twin-Bellows Forge",
      subtitle: "Time your steps across opposing belts and vertical gusts",
      tutorial: false,
      timeLimit: 100,
      strings: [
        { target: [1, 1], startT: 0.80 },
        { target: [3, 1], startT: 0.25 },
        { target: [1, 4], startT: 0.68 }
      ],
      belts: [
        { x: 145, y: 388, w: 660, h: 40, dir: -1, speed: 195 }, // Flips to +1 on 3rd
        { x: 145, y: 496, w: 660, h: 40, dir: 1, speed: 85 }
      ],
      furnaces: [
        { x: 210, y: 342, scale: 0.95 },
        { x: 750, y: 342, scale: 0.95 }
      ],
      drafts: [
        { type: "patrol", x1: 310, y1: 374, x2: 310, y2: 552, speed: 115, r: 21, phase: 0.2 },
        { type: "patrol", x1: 540, y1: 552, x2: 540, y2: 374, speed: 122, r: 21, phase: 1.5 },
        { type: "patrol", x1: 680, y1: 455, x2: 380, y2: 455, speed: 110, r: 20, phase: 0.8 }
      ]
    },

    // LEVEL 4: TEMPERED STEEL CADENCE
    {
      id: 4,
      name: "Tempered Steel Cadence",
      subtitle: "Four strings, diagonal drafts, and swift brass ratios",
      tutorial: false,
      timeLimit: 110,
      strings: [
        { target: [2, 1], startT: 0.22 },
        { target: [1, 3], startT: 0.72 },
        { target: [2, 5], startT: 0.78 },
        { target: [3, 4], startT: 0.16 }
      ],
      belts: [
        { x: 145, y: 388, w: 660, h: 40, dir: -1, speed: 125 },
        { x: 145, y: 494, w: 660, h: 40, dir: -1, speed: 195 }
      ],
      furnaces: [
        { x: 280, y: 342, scale: 1.0 },
        { x: 680, y: 342, scale: 1.0 }
      ],
      drafts: [
        { type: "patrol", x1: 250, y1: 380, x2: 730, y2: 545, speed: 130, r: 22, phase: 0.0 },
        { type: "patrol", x1: 730, y1: 380, x2: 250, y2: 545, speed: 130, r: 22, phase: 1.1 },
        { type: "patrol", x1: 490, y1: 374, x2: 490, y2: 552, speed: 125, r: 20, phase: 0.6 }
      ]
    },

    // LEVEL 5: QUENCHING TROUGH CROSSING
    {
      id: 5,
      name: "Quenching Trough Crossing",
      subtitle: "Three tiered conveyor lanes guarded by swirling soot",
      tutorial: false,
      timeLimit: 115,
      strings: [
        { target: [1, 4], startT: 0.75 },
        { target: [4, 1], startT: 0.20 },
        { target: [3, 5], startT: 0.78 },
        { target: [2, 3], startT: 0.15 }
      ],
      belts: [
        { x: 145, y: 374, w: 660, h: 36, dir: -1, speed: 115 },
        { x: 145, y: 444, w: 660, h: 36, dir: -1, speed: 195 }, // Reverses to +1 on 3rd
        { x: 145, y: 514, w: 660, h: 36, dir: 1, speed: 105 }
      ],
      furnaces: [
        { x: 190, y: 342, scale: 0.9 },
        { x: 480, y: 342, scale: 1.0 },
        { x: 770, y: 342, scale: 0.9 }
      ],
      drafts: [
        { type: "patrol", x1: 240, y1: 392, x2: 740, y2: 392, speed: 135, r: 20, phase: 0.0 },
        { type: "patrol", x1: 740, y1: 462, x2: 240, y2: 462, speed: 142, r: 20, phase: 1.0 },
        { type: "patrol", x1: 260, y1: 532, x2: 720, y2: 532, speed: 130, r: 20, phase: 2.0 },
        { type: "orbit", cx: 485, cy: 462, rx: 120, ry: 72, angularSpeed: 1.5, r: 20, phase: 0.4 }
      ]
    },

    // LEVEL 6: ANVIL RESONANCE
    {
      id: 6,
      name: "Anvil Resonance",
      subtitle: "Five harmonic strings amid cross-drafting furnace winds",
      tutorial: false,
      timeLimit: 120,
      strings: [
        { target: [1, 2], startT: 0.80 },
        { target: [3, 2], startT: 0.22 },
        { target: [1, 5], startT: 0.75 },
        { target: [4, 3], startT: 0.18 },
        { target: [5, 3], startT: 0.20 }
      ],
      belts: [
        { x: 145, y: 374, w: 660, h: 36, dir: -1, speed: 195 }, // Flips +1 at 3rd
        { x: 145, y: 444, w: 660, h: 36, dir: 1, speed: 115 },
        { x: 145, y: 514, w: 660, h: 36, dir: -1, speed: 195 }  // Flips +1 at 3rd
      ],
      furnaces: [
        { x: 200, y: 342, scale: 0.9 },
        { x: 480, y: 342, scale: 1.0 },
        { x: 760, y: 342, scale: 0.9 }
      ],
      drafts: [
        { type: "patrol", x1: 290, y1: 370, x2: 290, y2: 554, speed: 138, r: 21, phase: 0.0 },
        { type: "patrol", x1: 480, y1: 554, x2: 480, y2: 370, speed: 145, r: 21, phase: 0.9 },
        { type: "patrol", x1: 670, y1: 370, x2: 670, y2: 554, speed: 148, r: 21, phase: 1.7 },
        { type: "orbit", cx: 520, cy: 462, rx: 190, ry: 55, angularSpeed: -1.35, r: 21, phase: 0.3 }
      ]
    },

    // LEVEL 7: SLAG-RIVER SYMPHONY
    {
      id: 7,
      name: "Slag-River Symphony",
      subtitle: "High-ratio intervals under swirling charcoal vortices",
      tutorial: false,
      timeLimit: 120,
      strings: [
        { target: [1, 3], startT: 0.80 },
        { target: [5, 1], startT: 0.20 },
        { target: [2, 5], startT: 0.78 },
        { target: [3, 4], startT: 0.14 },
        { target: [1, 6], startT: 0.76 }
      ],
      belts: [
        { x: 145, y: 374, w: 660, h: 36, dir: -1, speed: 135 },
        { x: 145, y: 444, w: 660, h: 36, dir: -1, speed: 200 },
        { x: 145, y: 514, w: 660, h: 36, dir: -1, speed: 145 }
      ],
      furnaces: [
        { x: 220, y: 342, scale: 0.95 },
        { x: 480, y: 342, scale: 1.05 },
        { x: 740, y: 342, scale: 0.95 }
      ],
      drafts: [
        { type: "orbit", cx: 330, cy: 462, rx: 110, ry: 78, angularSpeed: 1.7, r: 21, phase: 0.0 },
        { type: "orbit", cx: 630, cy: 462, rx: 110, ry: 78, angularSpeed: -1.7, r: 21, phase: 1.5 },
        { type: "patrol", x1: 210, y1: 392, x2: 750, y2: 392, speed: 150, r: 20, phase: 0.5 },
        { type: "patrol", x1: 750, y1: 532, x2: 210, y2: 532, speed: 150, r: 20, phase: 2.1 },
        { type: "patrol", x1: 480, y1: 370, x2: 480, y2: 554, speed: 135, r: 20, phase: 0.9 }
      ]
    },

    // LEVEL 8: CRUCIBLE OVERDRIVE (6 strings -> 2 reversals!)
    {
      id: 8,
      name: "Crucible Overdrive",
      subtitle: "Six strings trigger TWO full conveyor reversals — stay sharp!",
      tutorial: false,
      timeLimit: 130,
      strings: [
        { target: [1, 1], startT: 0.16 },
        { target: [1, 4], startT: 0.78 },
        { target: [3, 2], startT: 0.18 },
        { target: [5, 2], startT: 0.22 },
        { target: [3, 5], startT: 0.80 },
        { target: [4, 5], startT: 0.16 }
      ],
      belts: [
        { x: 145, y: 374, w: 660, h: 36, dir: 1, speed: 130 },  // Flips -1 at 3rd, back to +1 at 6th!
        { x: 145, y: 444, w: 660, h: 36, dir: 1, speed: 200 },  // Flips -1 at 3rd, back to +1 at 6th!
        { x: 145, y: 514, w: 660, h: 36, dir: -1, speed: 120 }
      ],
      furnaces: [
        { x: 180, y: 342, scale: 0.95 },
        { x: 480, y: 342, scale: 1.08 },
        { x: 780, y: 342, scale: 0.95 }
      ],
      drafts: [
        { type: "patrol", x1: 230, y1: 392, x2: 730, y2: 392, speed: 158, r: 21, phase: 0.2 },
        { type: "patrol", x1: 730, y1: 462, x2: 230, y2: 462, speed: 162, r: 21, phase: 1.4 },
        { type: "patrol", x1: 230, y1: 532, x2: 730, y2: 532, speed: 156, r: 21, phase: 2.5 },
        { type: "orbit", cx: 380, cy: 462, rx: 95, ry: 76, angularSpeed: 1.85, r: 20, phase: 0.0 },
        { type: "orbit", cx: 610, cy: 462, rx: 95, ry: 76, angularSpeed: -1.85, r: 20, phase: 1.6 }
      ]
    },

    // LEVEL 9: OBSIDIAN CHORD
    {
      id: 9,
      name: "Obsidian Chord",
      subtitle: "Precision sixths and sevenths amidst tempestuous ash drafts",
      tutorial: false,
      timeLimit: 135,
      strings: [
        { target: [6, 1], startT: 0.22 },
        { target: [2, 3], startT: 0.80 },
        { target: [5, 3], startT: 0.16 },
        { target: [1, 5], startT: 0.78 },
        { target: [4, 3], startT: 0.18 },
        { target: [2, 5], startT: 0.82 }
      ],
      belts: [
        { x: 145, y: 374, w: 660, h: 36, dir: 1, speed: 205 },
        { x: 145, y: 444, w: 660, h: 36, dir: -1, speed: 140 },
        { x: 145, y: 514, w: 660, h: 36, dir: 1, speed: 205 }
      ],
      furnaces: [
        { x: 170, y: 342, scale: 0.95 },
        { x: 375, y: 342, scale: 1.0 },
        { x: 585, y: 342, scale: 1.0 },
        { x: 790, y: 342, scale: 0.95 }
      ],
      drafts: [
        { type: "patrol", x1: 270, y1: 370, x2: 270, y2: 554, speed: 155, r: 21, phase: 0.0 },
        { type: "patrol", x1: 420, y1: 554, x2: 420, y2: 370, speed: 160, r: 21, phase: 1.1 },
        { type: "patrol", x1: 560, y1: 370, x2: 560, y2: 554, speed: 165, r: 21, phase: 2.0 },
        { type: "patrol", x1: 700, y1: 554, x2: 700, y2: 370, speed: 160, r: 21, phase: 0.5 },
        { type: "orbit", cx: 480, cy: 462, rx: 220, ry: 68, angularSpeed: 1.65, r: 22, phase: 0.7 },
        { type: "orbit", cx: 480, cy: 462, rx: 220, ry: 68, angularSpeed: 1.65, r: 22, phase: 3.84 }
      ]
    },

    // LEVEL 10: HEART OF THE CINDER-HEARTH
    {
      id: 10,
      name: "Heart of the Cinder-Hearth",
      subtitle: "Master the grand six-string forge and escape the inferno",
      tutorial: false,
      timeLimit: 145,
      strings: [
        { target: [1, 6], startT: 0.78 },
        { target: [5, 2], startT: 0.16 },
        { target: [3, 5], startT: 0.82 },
        { target: [4, 3], startT: 0.15 },
        { target: [2, 5], startT: 0.78 },
        { target: [6, 1], startT: 0.20 }
      ],
      belts: [
        { x: 145, y: 374, w: 660, h: 36, dir: 1, speed: 210 },
        { x: 145, y: 444, w: 660, h: 36, dir: 1, speed: 210 },
        { x: 145, y: 514, w: 660, h: 36, dir: 1, speed: 155 }
      ],
      furnaces: [
        { x: 170, y: 342, scale: 1.0 },
        { x: 375, y: 342, scale: 1.08 },
        { x: 585, y: 342, scale: 1.08 },
        { x: 790, y: 342, scale: 1.0 }
      ],
      drafts: [
        { type: "patrol", x1: 220, y1: 392, x2: 750, y2: 392, speed: 175, r: 22, phase: 0.0 },
        { type: "patrol", x1: 750, y1: 462, x2: 220, y2: 462, speed: 180, r: 22, phase: 1.2 },
        { type: "patrol", x1: 220, y1: 532, x2: 750, y2: 532, speed: 175, r: 22, phase: 2.3 },
        { type: "patrol", x1: 350, y1: 370, x2: 350, y2: 554, speed: 162, r: 21, phase: 0.4 },
        { type: "patrol", x1: 615, y1: 554, x2: 615, y2: 370, speed: 168, r: 21, phase: 1.8 },
        { type: "orbit", cx: 485, cy: 462, rx: 165, ry: 75, angularSpeed: -2.0, r: 22, phase: 0.6 },
        { type: "orbit", cx: 485, cy: 462, rx: 165, ry: 75, angularSpeed: -2.0, r: 22, phase: 3.74 }
      ]
    }
  ];

  // --------------------------------------------------------------------------
  // WEB AUDIO SOUND ENGINE (Zero external assets)
  // --------------------------------------------------------------------------
  class ForgeAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playPluck(t) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Frequencies inversely proportional to left & right string lengths
      const base = 130;
      const f1 = Math.min(980, base / Math.max(0.12, t));
      const f2 = Math.min(980, base / Math.max(0.12, 1 - t));
      [f1, f2].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.58);
      });
    }

    playLockSuccess(t) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      this.playPluck(t);
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        gain.gain.setValueAtTime(0.001, now + i * 0.055);
        gain.gain.linearRampToValueAtTime(0.09, now + i * 0.055 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.45);
      });
    }

    playError() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [155, 164].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq * 0.78, now + 0.22);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      });
    }

    playConveyorReverse() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.36);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    }

    playHit() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.32);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    playGateUnlock() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [293.66, 440, 587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.001, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.11, now + i * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.58);
      });
    }

    playVictory() {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      [392, 493.88, 587.33, 783.99, 987.77].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.001, now + i * 0.09);
        gain.gain.linearRampToValueAtTime(0.12, now + i * 0.09 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.7);
      });
    }
  }

  // --------------------------------------------------------------------------
  // RATIO CALCULATION HELPERS
  // --------------------------------------------------------------------------
  function evaluateRatio(t, targetPair) {
    const targetT = targetPair[0] / (targetPair[0] + targetPair[1]);
    const targetErr = Math.abs(t - targetT);
    const isTargetMatch = targetErr <= RATIO_TOLERANCE;

    let best = KNOWN_RATIOS[0];
    let bestDist = Infinity;
    for (const r of KNOWN_RATIOS) {
      const d = Math.abs(t - r.t);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }

    const leftPct = Math.round(t * 100);
    const rightPct = 100 - leftPct;
    const exact = bestDist <= RATIO_TOLERANCE;
    const label = isTargetMatch
      ? `${targetPair[0]} : ${targetPair[1]}`
      : exact
      ? `${best.a} : ${best.b}`
      : `~${best.a}:${best.b} (${leftPct}:${rightPct})`;

    return {
      isTargetMatch,
      exact,
      targetErr,
      label,
      nearestLabel: `${best.a}:${best.b}`
    };
  }

  function formatTimer(sec) {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const hudEl = document.getElementById("hud");
  const hudLevel = document.getElementById("hud-level");
  const hudScore = document.getElementById("hud-score");
  const hudLives = document.getElementById("hud-lives");
  const hudTimer = document.getElementById("hud-timer");
  const hudTargetRatio = document.getElementById("hud-target-ratio");
  const hudCurrentRatio = document.getElementById("hud-current-ratio");
  const hudActivations = document.getElementById("hud-activations");
  const hudConveyor = document.getElementById("hud-conveyor");
  const hudSoundIco = document.getElementById("hud-sound-ico");
  const hudSoundTxt = document.getElementById("hud-sound-txt");
  const btnHudSound = document.getElementById("btn-hud-sound");

  const tutorialStrip = document.getElementById("tutorial-strip");
  const selectionChip = document.getElementById("selection-chip");

  const screens = {
    MENU: document.getElementById("screen-menu"),
    LEVELS: document.getElementById("screen-levels"),
    HOWTO: document.getElementById("screen-howto"),
    PAUSED: document.getElementById("screen-pause"),
    LEVEL_COMPLETE: document.getElementById("screen-complete"),
    GAME_OVER: document.getElementById("screen-gameover"),
    VICTORY: document.getElementById("screen-victory")
  };

  // --------------------------------------------------------------------------
  // GAME STATE
  // --------------------------------------------------------------------------
  const audio = new ForgeAudio();

  const state = {
    screen: GAME_STATES.MENU,
    levelIdx: 0,
    score: 0,
    levelStartScore: 0,
    lives: 3,
    maxLives: 3,
    timeLeft: 90,
    activations: 0,
    conveyorFlips: 0,
    controlMode: "BRIDGE", // "BRIDGE" | "WALK"
    selectedStringIdx: 0,
    draggingIdx: -1,
    hoverStringIdx: -1,
    exitUnlocked: false,
    gateOpenProgress: 0, // 0..1
    clearedLevels: new Set(),
    globalTime: 0,
    shakeTimer: 0,
    shakeIntensity: 0,
    chipTimer: 0,
    chipText: "",
    chipTone: "normal",

    strings: [],
    belts: [],
    furnaces: [],
    drafts: [],
    particles: [],
    floatTexts: [],

    player: {
      x: 82,
      y: 462,
      r: 17,
      facing: 1,
      walkPhase: 0,
      invulnTimer: 0,
      hurtFlash: 0,
      moveTarget: null
    },

    exitDoor: { x: 874, y: 462, w: 54, h: 92 },
    keys: new Set(),
    pluckCooldown: 0
  };

  // --------------------------------------------------------------------------
  // UI & OVERLAY HELPERS
  // --------------------------------------------------------------------------
  function setScreen(nextScreen) {
    state.screen = nextScreen;
    Object.values(screens).forEach((el) => el.classList.remove("active"));
    if (screens[nextScreen]) {
      screens[nextScreen].classList.add("active");
    }
    const inGame =
      nextScreen === GAME_STATES.PLAYING ||
      nextScreen === GAME_STATES.PAUSED ||
      nextScreen === GAME_STATES.LEVEL_COMPLETE ||
      nextScreen === GAME_STATES.GAME_OVER;

    hudEl.classList.toggle("hidden", !inGame);
    tutorialStrip.classList.toggle("hidden", nextScreen !== GAME_STATES.PLAYING);
    if (nextScreen !== GAME_STATES.PLAYING) {
      selectionChip.classList.add("hidden");
    }
  }

  function showChip(text, tone = "normal", duration = 2.4) {
    state.chipText = text;
    state.chipTone = tone;
    state.chipTimer = duration;
    selectionChip.textContent = text;
    selectionChip.classList.remove("hidden", "error", "success");
    if (tone === "error") selectionChip.classList.add("error");
    if (tone === "success") selectionChip.classList.add("success");
  }

  function updateSoundButtons() {
    const on = audio.enabled;
    document.getElementById("menu-sound-state").textContent = on ? "ON" : "OFF";
    document.getElementById("pause-sound-state").textContent = on ? "ON" : "OFF";
    hudSoundTxt.textContent = on ? "ON" : "OFF";
    hudSoundIco.innerHTML = on ? "&#128266;" : "&#128263;";
    btnHudSound.classList.toggle("muted", !on);
  }

  function toggleSound() {
    audio.enabled = !audio.enabled;
    updateSoundButtons();
  }

  function buildLevelGrid() {
    const grid = document.getElementById("level-grid");
    grid.innerHTML = "";
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement("button");
      btn.className = "level-tile" + (state.clearedLevels.has(lvl.id) ? " cleared" : "");
      btn.innerHTML = `
        <span class="lvl-num">${lvl.id}</span>
        <span class="lvl-name">${lvl.name}</span>
        <span class="lvl-meta">${lvl.strings.length} Strings &bull; ${lvl.drafts.length} Drafts</span>
      `;
      btn.addEventListener("click", () => startLevel(idx, true));
      grid.appendChild(btn);
    });
  }

  // --------------------------------------------------------------------------
  // LEVEL INITIALIZATION
  // --------------------------------------------------------------------------
  function computeStringLayout(count) {
    const layouts = [];
    if (count <= 3) {
      const x1 = 170;
      const x2 = 790;
      const startY = count === 2 ? 140 : 104;
      const gapY = count === 2 ? 105 : 82;
      for (let i = 0; i < count; i++) {
        layouts.push({ x1, x2, y: startY + i * gapY });
      }
    } else {
      const rows = Math.ceil(count / 2);
      const startY = rows === 2 ? 132 : 102;
      const gapY = rows === 2 ? 112 : 84;
      for (let i = 0; i < count; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x1 = col === 0 ? 64 : 508;
        const x2 = col === 0 ? 452 : 896;
        layouts.push({ x1, x2, y: startY + row * gapY });
      }
    }
    return layouts;
  }

  function startLevel(idx, resetScore = false) {
    state.levelIdx = idx;
    if (resetScore) state.score = 0;
    state.levelStartScore = state.score;

    const lvl = LEVELS[idx];
    state.lives = state.maxLives;
    state.timeLeft = lvl.timeLimit;
    state.activations = 0;
    state.conveyorFlips = 0;
    state.controlMode = "BRIDGE";
    state.selectedStringIdx = 0;
    state.draggingIdx = -1;
    state.exitUnlocked = false;
    state.gateOpenProgress = 0;
    state.particles = [];
    state.floatTexts = [];
    state.shakeTimer = 0;

    const layouts = computeStringLayout(lvl.strings.length);
    state.strings = lvl.strings.map((s, i) => ({
      index: i,
      x1: layouts[i].x1,
      x2: layouts[i].x2,
      y: layouts[i].y,
      t: s.startT,
      target: s.target,
      locked: false,
      vibAmp: 5.5,
      vibPhase: i * 1.4,
      gearAngle: s.startT * Math.PI * 6,
      flashTimer: 0,
      flashColor: "#ffc845"
    }));

    state.belts = lvl.belts.map((b) => ({
      ...b,
      offset: 0,
      reverseFlash: 0
    }));

    state.furnaces = lvl.furnaces.map((f) => ({ ...f }));

    state.drafts = lvl.drafts.map((d) => ({
      ...d,
      x: d.type === "patrol" ? d.x1 : d.cx,
      y: d.type === "patrol" ? d.y1 : d.cy,
      t: d.phase || 0,
      swirl: 0
    }));

    state.player = {
      x: 82,
      y: 462,
      r: 17,
      facing: 1,
      walkPhase: 0,
      invulnTimer: 0,
      hurtFlash: 0,
      moveTarget: null
    };

    setScreen(GAME_STATES.PLAYING);
    showChip(`Level ${lvl.id}: ${lvl.name} — Tune String 1 to ${lvl.strings[0].target[0]}:${lvl.strings[0].target[1]}`, "normal", 3.4);
    syncHUD();
  }

  // --------------------------------------------------------------------------
  // PARTICLES & FLOATING FEEDBACK
  // --------------------------------------------------------------------------
  function spawnParticles(x, y, count, color, speed = 90, life = 0.7, upward = false) {
    for (let i = 0; i < count; i++) {
      const ang = upward ? -Math.PI * 0.5 + (Math.random() - 0.5) * 1.4 : Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.85);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.8 + Math.random() * 2.8,
        color,
        life,
        maxLife: life
      });
    }
  }

  function addFloatText(x, y, text, color = "#ffc845") {
    state.floatTexts.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
  }

  // --------------------------------------------------------------------------
  // BRIDGE ACTIVATION & CONVEYOR REVERSAL
  // --------------------------------------------------------------------------
  function selectNextUnlocked(fromIdx = state.selectedStringIdx) {
    const n = state.strings.length;
    for (let offset = 1; offset <= n; offset++) {
      const cand = (fromIdx + offset) % n;
      if (!state.strings[cand].locked) {
        state.selectedStringIdx = cand;
        return true;
      }
    }
    return false;
  }

  function confirmSelectedBridge() {
    if (state.screen !== GAME_STATES.PLAYING) return;
    const str = state.strings[state.selectedStringIdx];
    if (!str) return;

    if (str.locked) {
      if (!selectNextUnlocked(state.selectedStringIdx)) {
        state.controlMode = "WALK";
        showChip("All strings locked! Walk the blacksmith to the Exit Gate →", "success", 2.8);
      }
      return;
    }

    const res = evaluateRatio(str.t, str.target);
    const bx = str.x1 + str.t * (str.x2 - str.x1);

    if (res.isTargetMatch) {
      // Snap cleanly to exact target ratio
      const exactT = str.target[0] / (str.target[0] + str.target[1]);
      str.t = exactT;
      str.locked = true;
      str.vibAmp = 10;
      str.flashTimer = 0.65;
      str.flashColor = "#3ee89c";

      const accuracyBonus = Math.round(Math.max(0, 1 - res.targetErr / RATIO_TOLERANCE) * 100);
      const pts = 250 + accuracyBonus;
      state.score += pts;
      state.activations += 1;

      audio.playLockSuccess(str.t);
      spawnParticles(bx, str.y, 24, "#ffc845", 130, 0.8);
      spawnParticles(bx, str.y, 14, "#3ee89c", 95, 0.7);
      addFloatText(bx, str.y - 18, `LOCKED ${str.target[0]}:${str.target[1]}! +${pts}`, "#3ee89c");

      // EVERY 3RD SUCCESSFUL ACTIVATION REVERSES CONVEYOR BELTS!
      if (state.activations % 3 === 0) {
        state.conveyorFlips += 1;
        state.belts.forEach((b) => {
          b.dir *= -1;
          b.reverseFlash = 0.9;
          spawnParticles(b.x + b.w * 0.5, b.y + b.h * 0.5, 16, "#ff9f43", 120, 0.65);
        });
        audio.playConveyorReverse();
        state.shakeTimer = 0.28;
        state.shakeIntensity = 5;
        addFloatText(W / 2, 360, "CONVEYORS REVERSED!", "#ff9f43");
        showChip("3rd Activation! Conveyor belt directions REVERSED!", "success", 2.8);
      } else {
        const untilFlip = 3 - (state.activations % 3);
        showChip(`String ${str.index + 1} tuned! (${untilFlip} until conveyor reversal)`, "success", 2.2);
      }

      // Check if ALL strings in level are locked
      const allLocked = state.strings.every((s) => s.locked);
      if (allLocked) {
        state.exitUnlocked = true;
        state.controlMode = "WALK";
        audio.playGateUnlock();
        spawnParticles(state.exitDoor.x, state.exitDoor.y, 32, "#ffc845", 150, 1.0);
        showChip("ALL STRINGS HARMONIZED! Guide the blacksmith into the Exit Gate →", "success", 4.0);
      } else {
        selectNextUnlocked(state.selectedStringIdx);
      }
    } else {
      // Incorrect positioning feedback
      str.flashTimer = 0.45;
      str.flashColor = "#ff4530";
      state.score = Math.max(0, state.score - 25);
      audio.playError();
      spawnParticles(bx, str.y, 12, "#ff4530", 95, 0.5);
      addFloatText(bx, str.y - 16, `Off-tune (${res.label})`, "#ff6b57");
      showChip(`Off-tune! Target is ${str.target[0]}:${str.target[1]} (currently ${res.label})`, "error", 2.4);
    }

    syncHUD();
  }

  // --------------------------------------------------------------------------
  // HUD SYNCHRONIZATION
  // --------------------------------------------------------------------------
  function syncHUD() {
    const lvl = LEVELS[state.levelIdx];
    hudLevel.textContent = `${lvl.id} / ${LEVELS.length}`;
    hudScore.textContent = String(state.score).padStart(5, "0");

    // Lives ember pips
    let livesHtml = "";
    for (let i = 0; i < state.maxLives; i++) {
      livesHtml += `<span class="ember-life ${i < state.lives ? "" : "lost"}"></span>`;
    }
    hudLives.innerHTML = livesHtml;

    // Timer
    hudTimer.textContent = formatTimer(state.timeLeft);
    hudTimer.classList.remove("gold", "danger");
    if (state.timeLeft <= 15) hudTimer.classList.add("danger");
    else if (state.timeLeft <= 30) hudTimer.classList.add("gold");

    // Selected string ratios
    const str = state.strings[state.selectedStringIdx];
    if (str) {
      hudTargetRatio.textContent = `${str.target[0]} : ${str.target[1]}`;
      const res = evaluateRatio(str.t, str.target);
      hudCurrentRatio.textContent = res.label;
      hudCurrentRatio.classList.remove("emerald", "gold", "danger");
      if (str.locked || res.isTargetMatch) {
        hudCurrentRatio.classList.add("emerald");
      }
    }

    // Activations & Next Reversal indicator
    const rem = 3 - (state.activations % 3);
    hudActivations.textContent = `${state.activations} / ${state.strings.length} (Flip: ${rem})`;

    // Conveyor direction summary
    if (state.belts.length === 1) {
      hudConveyor.innerHTML = state.belts[0].dir > 0 ? "&rarr; RIGHT" : "&larr; LEFT";
    } else {
      const dirs = state.belts.map((b) => (b.dir > 0 ? "&rarr;" : "&larr;")).join(" ");
      hudConveyor.innerHTML = dirs;
    }
  }

  // --------------------------------------------------------------------------
  // UPDATE LOOP
  // --------------------------------------------------------------------------
  function update(dt) {
    state.globalTime += dt;
    if (state.pluckCooldown > 0) state.pluckCooldown -= dt;

    if (state.chipTimer > 0) {
      state.chipTimer -= dt;
      if (state.chipTimer <= 0) {
        selectionChip.classList.add("hidden");
      }
    }

    // Always animate ambient furnace sparks on Menu / Playing
    if (Math.random() < 0.35) {
      const fList =
        state.screen === GAME_STATES.MENU ||
        state.screen === GAME_STATES.LEVELS ||
        state.screen === GAME_STATES.HOWTO
          ? [{ x: 180, y: 360 }, { x: 780, y: 360 }]
          : state.furnaces;
      if (fList.length > 0) {
        const f = fList[Math.floor(Math.random() * fList.length)];
        spawnParticles(f.x + (Math.random() - 0.5) * 36, f.y - 14, 1, Math.random() < 0.5 ? "#ff9f43" : "#ff4d1a", 55, 1.1, true);
      }
    }

    // Update particles even on menus
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 28 * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      const ft = state.floatTexts[i];
      ft.y -= 26 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatTexts.splice(i, 1);
    }

    if (state.screen !== GAME_STATES.PLAYING) return;

    // Screen shake decay
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);

    // Countdown timer
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      triggerGameOver("The forge hearth cooled before you could finish!");
      return;
    }

    // Exit door opening animation
    if (state.exitUnlocked && state.gateOpenProgress < 1) {
      state.gateOpenProgress = Math.min(1, state.gateOpenProgress + dt * 1.4);
    }

    // Animate strings & keyboard bridge sliding
    const str = state.strings[state.selectedStringIdx];
    const fine = state.keys.has("ShiftLeft") || state.keys.has("ShiftRight");
    const slideSpeed = fine ? BRIDGE_FINE_SPEED : BRIDGE_SPEED;

    if (state.controlMode === "BRIDGE" && str && !str.locked) {
      let deltaT = 0;
      if (state.keys.has("KeyA") || state.keys.has("ArrowLeft")) deltaT -= slideSpeed * dt;
      if (state.keys.has("KeyD") || state.keys.has("ArrowRight")) deltaT += slideSpeed * dt;
      if (deltaT !== 0) {
        str.t = Math.max(0.08, Math.min(0.92, str.t + deltaT));
        str.gearAngle += deltaT * 22;
        str.vibAmp = Math.max(str.vibAmp, 7.5);
        if (state.pluckCooldown <= 0) {
          audio.playPluck(str.t);
          state.pluckCooldown = 0.24;
        }
      }
    }

    state.strings.forEach((s) => {
      s.vibPhase += dt * (18 + (1 / Math.max(0.15, s.t * (1 - s.t))) * 1.5);
      const targetAmp = s.locked ? 4.8 : 3.2;
      s.vibAmp += (targetAmp - s.vibAmp) * Math.min(1, dt * 4);
      if (s.flashTimer > 0) s.flashTimer = Math.max(0, s.flashTimer - dt);
    });

    // Update conveyor belts
    state.belts.forEach((b) => {
      b.offset = (b.offset + b.dir * b.speed * dt) % 36;
      if (b.reverseFlash > 0) b.reverseFlash = Math.max(0, b.reverseFlash - dt);
    });

    // Update charcoal drafts
    state.drafts.forEach((d) => {
      d.swirl += dt * 4.5;
      if (d.type === "patrol") {
        const dx = d.x2 - d.x1;
        const dy = d.y2 - d.y1;
        const dist = Math.hypot(dx, dy) || 1;
        d.t += (d.speed / dist) * dt;
        const ping = 0.5 - 0.5 * Math.cos(d.t * Math.PI);
        d.x = d.x1 + dx * ping;
        d.y = d.y1 + dy * ping;
      } else if (d.type === "orbit") {
        d.t += d.angularSpeed * dt;
        d.x = d.cx + Math.cos(d.t) * d.rx;
        d.y = d.cy + Math.sin(d.t) * d.ry;
      }
      if (Math.random() < 0.25) {
        spawnParticles(d.x + (Math.random() - 0.5) * 14, d.y + (Math.random() - 0.5) * 14, 1, "#3d3434", 25, 0.45);
      }
    });

    // Update player blacksmith movement
    updatePlayer(dt);

    // Check collisions with charcoal drafts
    if (state.player.invulnTimer > 0) state.player.invulnTimer -= dt;
    if (state.player.hurtFlash > 0) state.player.hurtFlash -= dt;

    if (state.player.invulnTimer <= 0) {
      for (const d of state.drafts) {
        const dist = Math.hypot(state.player.x - d.x, state.player.y - d.y);
        if (dist < state.player.r + d.r - 4) {
          handleDraftHit(d);
          break;
        }
      }
    }

    // Check Exit Door reach
    if (state.exitUnlocked) {
      const distExit = Math.hypot(state.player.x - state.exitDoor.x, state.player.y - state.exitDoor.y);
      if (distExit < 34) {
        handleLevelComplete();
        return;
      }
    }

    syncHUD();
  }

  function updatePlayer(dt) {
    const p = state.player;
    let vx = 0;
    let vy = 0;

    // Vertical movement ALWAYS available via W/S or Up/Down so player can dodge drafts anytime
    if (state.keys.has("KeyW") || state.keys.has("ArrowUp")) vy -= 1;
    if (state.keys.has("KeyS") || state.keys.has("ArrowDown")) vy += 1;

    // Horizontal keyboard movement in WALK mode (or Shift + A/D in Bridge mode)
    const allowHorizKey =
      state.controlMode === "WALK" ||
      state.keys.has("ShiftLeft") ||
      state.keys.has("ShiftRight");
    if (allowHorizKey) {
      if (state.keys.has("KeyA") || state.keys.has("ArrowLeft")) vx -= 1;
      if (state.keys.has("KeyD") || state.keys.has("ArrowRight")) vx += 1;
    }

    if (vx !== 0 || vy !== 0) {
      p.moveTarget = null;
      const len = Math.hypot(vx, vy);
      vx = (vx / len) * PLAYER_SPEED;
      vy = (vy / len) * PLAYER_SPEED;
      if (vx !== 0) p.facing = vx > 0 ? 1 : -1;
      p.walkPhase += dt * 11;
    } else if (p.moveTarget) {
      const dx = p.moveTarget.x - p.x;
      const dy = p.moveTarget.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        p.moveTarget = null;
      } else {
        vx = (dx / dist) * PLAYER_SPEED;
        vy = (dy / dist) * PLAYER_SPEED;
        if (Math.abs(dx) > 2) p.facing = dx > 0 ? 1 : -1;
        p.walkPhase += dt * 11;
      }
    }

    // Conveyor belt push when standing on a belt
    let beltPushX = 0;
    for (const b of state.belts) {
      if (p.x >= b.x - 4 && p.x <= b.x + b.w + 4 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) {
        beltPushX = b.dir * b.speed;
        break;
      }
    }

    p.x += (vx + beltPushX) * dt;
    p.y += vy * dt;

    // Clamp to workshop floor bounds
    p.x = Math.max(48, Math.min(912, p.x));
    p.y = Math.max(368, Math.min(556, p.y));
  }

  function handleDraftHit(draft) {
    const p = state.player;
    state.lives -= 1;
    p.invulnTimer = 1.6;
    p.hurtFlash = 0.45;
    p.moveTarget = null;

    // Knockback away from draft
    const dx = p.x - draft.x;
    const dy = p.y - draft.y;
    const dist = Math.hypot(dx, dy) || 1;
    p.x = Math.max(48, Math.min(912, p.x + (dx / dist) * 38));
    p.y = Math.max(368, Math.min(556, p.y + (dy / dist) * 32));

    state.shakeTimer = 0.35;
    state.shakeIntensity = 8;
    audio.playHit();
    spawnParticles(p.x, p.y, 22, "#ff4520", 145, 0.7);
    addFloatText(p.x, p.y - 24, "-1 LIFE!", "#ff4520");

    if (state.lives <= 0) {
      triggerGameOver("Charcoal drafts extinguished your forge spirit!");
    } else {
      showChip(`Hit by charcoal draft! ${state.lives} ${state.lives === 1 ? "life" : "lives"} left`, "error", 2.2);
      syncHUD();
    }
  }

  function handleLevelComplete() {
    const timeBonus = Math.round(state.timeLeft * 10);
    const lifeBonus = state.lives * 150;
    state.score += timeBonus + lifeBonus;
    state.clearedLevels.add(LEVELS[state.levelIdx].id);
    buildLevelGrid();

    if (state.levelIdx === LEVELS.length - 1) {
      audio.playVictory();
      document.getElementById("victory-score").textContent = state.score.toLocaleString();
      setScreen(GAME_STATES.VICTORY);
    } else {
      audio.playVictory();
      document.getElementById("complete-subtitle").textContent = `${LEVELS[state.levelIdx].name} harmonized! (+${timeBonus} time bonus, +${lifeBonus} life bonus)`;
      document.getElementById("complete-score").textContent = (state.score - state.levelStartScore).toLocaleString();
      document.getElementById("complete-time").textContent = formatTimer(state.timeLeft);
      document.getElementById("complete-lives").textContent = `${state.lives} / ${state.maxLives}`;
      setScreen(GAME_STATES.LEVEL_COMPLETE);
    }
    syncHUD();
  }

  function triggerGameOver(reason) {
    audio.playHit();
    document.getElementById("gameover-reason").textContent = reason;
    document.getElementById("gameover-score").textContent = state.score.toLocaleString();
    setScreen(GAME_STATES.GAME_OVER);
    syncHUD();
  }

  // --------------------------------------------------------------------------
  // 2D CANVAS RENDERER — DETAILED BLACKSMITH WORKSHOP ART
  // --------------------------------------------------------------------------
  function render() {
    ctx.save();

    if (state.shakeTimer > 0) {
      const mag = state.shakeIntensity * (state.shakeTimer / 0.35);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawWorkshopBackdrop();

    if (
      state.screen === GAME_STATES.MENU ||
      state.screen === GAME_STATES.HOWTO ||
      state.screen === GAME_STATES.LEVELS
    ) {
      renderAnimatedMenuScene();
      ctx.restore();
      return;
    }

    // Furnaces along workshop ledge
    state.furnaces.forEach((f) => drawFurnace(f.x, f.y, f.scale));

    // Exit Vault Gate
    drawExitDoor();

    // Conveyor belts
    state.belts.forEach((b) => drawConveyorBelt(b));

    // Monochord String Nodes
    state.strings.forEach((s, idx) => drawMonochordString(s, idx));

    // Move Target marker (if mouse-walking)
    if (state.player.moveTarget) {
      const mt = state.player.moveTarget;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 200, 69, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mt.x, mt.y, 10 + Math.sin(state.globalTime * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Blacksmith character
    drawBlacksmith(state.player);

    // Charcoal drafts
    state.drafts.forEach((d) => drawCharcoalDraft(d));

    // Particles & floating texts
    drawParticles();
    drawFloatTexts();

    // Subtle control mode badge in corner of canvas
    drawCanvasStatusBadge();

    ctx.restore();
  }

  function drawWorkshopBackdrop() {
    // Stone wall gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#15100e");
    bgGrad.addColorStop(0.55, "#1f1512");
    bgGrad.addColorStop(1, "#0e0a09");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle masonry brick lines on upper wall
    ctx.strokeStyle = "rgba(255, 190, 140, 0.04)";
    ctx.lineWidth = 1;
    for (let y = 24; y < 345; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      const offset = (Math.floor(y / 28) % 2) * 34;
      for (let x = offset; x < W; x += 68) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 28);
        ctx.stroke();
      }
    }

    // Iron ceiling beams & riveted arches
    ctx.fillStyle = "#120d0b";
    ctx.fillRect(0, 0, W, 38);
    ctx.fillStyle = "#2b1d17";
    ctx.fillRect(0, 38, W, 6);
    for (let x = 24; x < W; x += 48) {
      ctx.fillStyle = "#593e31";
      ctx.beginPath();
      ctx.arc(x, 22, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Workshop floor stone deck (y = 342..600)
    const floorGrad = ctx.createLinearGradient(0, 342, 0, H);
    floorGrad.addColorStop(0, "#241915");
    floorGrad.addColorStop(1, "#130d0b");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 342, W, H - 342);

    // Glowing forge ledge divider
    ctx.fillStyle = "#3a271f";
    ctx.fillRect(0, 340, W, 8);
    ctx.fillStyle = "rgba(255, 110, 30, 0.25)";
    ctx.fillRect(0, 346, W, 2);

    // Floor stone tiles
    ctx.strokeStyle = "rgba(0, 0, 0, 0.32)";
    ctx.lineWidth = 1.5;
    for (let x = 40; x < W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 348);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 390; y < H; y += 52) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Safe Start Alcove & Right Exit Platform markings
    ctx.fillStyle = "rgba(255, 190, 90, 0.06)";
    ctx.fillRect(26, 358, 108, 210);
    ctx.strokeStyle = "rgba(255, 190, 90, 0.18)";
    ctx.strokeRect(26, 358, 108, 210);

    ctx.fillStyle = "rgba(62, 232, 156, 0.05)";
    ctx.fillRect(818, 358, 116, 210);
    ctx.strokeStyle = state.exitUnlocked ? "rgba(62, 232, 156, 0.4)" : "rgba(255, 130, 60, 0.16)";
    ctx.strokeRect(818, 358, 116, 210);
  }

  function drawFurnace(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const pulse = 0.85 + 0.15 * Math.sin(state.globalTime * 7 + x);

    // Warm radial glow
    const glow = ctx.createRadialGradient(0, -18, 8, 0, -18, 95);
    glow.addColorStop(0, `rgba(255, 120, 30, ${0.34 * pulse})`);
    glow.addColorStop(1, "rgba(255, 60, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -18, 95, 0, Math.PI * 2);
    ctx.fill();

    // Chimney pipe
    ctx.fillStyle = "#1d1513";
    ctx.strokeStyle = "#453127";
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -78, 32, 36);
    ctx.strokeRect(-16, -78, 32, 36);

    // Arched stone hearth
    ctx.fillStyle = "#2b1e19";
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.lineTo(-36, -34);
    ctx.arc(0, -34, 36, Math.PI, 0);
    ctx.lineTo(36, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fire mouth arch
    ctx.fillStyle = "#110806";
    ctx.beginPath();
    ctx.moveTo(-22, 2);
    ctx.lineTo(-22, -24);
    ctx.arc(0, -24, 22, Math.PI, 0);
    ctx.lineTo(22, 2);
    ctx.closePath();
    ctx.fill();

    // Animated layered flames
    for (let layer = 0; layer < 3; layer++) {
      const colors = ["#ff3300", "#ff841f", "#ffe570"];
      const w = 19 - layer * 5;
      const h = (30 - layer * 7) * (0.92 + 0.14 * Math.sin(state.globalTime * (9 + layer * 3) + x));
      ctx.fillStyle = colors[layer];
      ctx.beginPath();
      ctx.moveTo(-w, 1);
      ctx.quadraticCurveTo(-w * 0.5, -h * 0.65, Math.sin(state.globalTime * 10 + layer) * 3, -h);
      ctx.quadraticCurveTo(w * 0.5, -h * 0.65, w, 1);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawConveyorBelt(b) {
    ctx.save();
    const { x, y, w, h, dir, offset, reverseFlash } = b;

    // Frame shadow & chassis
    ctx.fillStyle = "#120d0b";
    ctx.fillRect(x - 6, y - 3, w + 12, h + 6);

    // Belt surface
    const beltGrad = ctx.createLinearGradient(x, y, x, y + h);
    beltGrad.addColorStop(0, "#2f2420");
    beltGrad.addColorStop(0.5, "#231a17");
    beltGrad.addColorStop(1, "#18110f");
    ctx.fillStyle = beltGrad;
    ctx.fillRect(x, y, w, h);

    // Moving tread slats & directional chevrons
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 8, y + 2, w - 16, h - 4);
    ctx.clip();

    const step = 36;
    const shift = ((offset % step) + step) % step;
    for (let sx = x - step + shift; sx < x + w + step; sx += step) {
      ctx.strokeStyle = "rgba(18, 12, 10, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, y + 3);
      ctx.lineTo(sx, y + h - 3);
      ctx.stroke();

      // Glowing chevron arrow
      const cy = y + h * 0.5;
      ctx.strokeStyle = reverseFlash > 0 ? "#ffe074" : "rgba(255, 138, 43, 0.72)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx + 10 - dir * 5, cy - 6);
      ctx.lineTo(sx + 10 + dir * 5, cy);
      ctx.lineTo(sx + 10 - dir * 5, cy + 6);
      ctx.stroke();
    }
    ctx.restore();

    // Brass border rails
    ctx.strokeStyle = reverseFlash > 0 ? "#ffd15c" : "#6b4c39";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Rotating end drive gears
    [x + 6, x + w - 6].forEach((gx) => {
      const gy = y + h * 0.5;
      const rot = (offset / 18) * dir;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(rot);
      ctx.fillStyle = "#5c3f2e";
      ctx.strokeStyle = "#d19c62";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, h * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(-h * 0.34, 0);
        ctx.lineTo(h * 0.34, 0);
        ctx.stroke();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function drawMonochordString(s, idx) {
    const { x1, x2, y, t, target, locked, vibAmp, vibPhase, gearAngle, flashTimer, flashColor } = s;
    const len = x2 - x1;
    const bx = x1 + t * len;
    const isSelected = idx === state.selectedStringIdx && state.controlMode === "BRIDGE";
    const res = evaluateRatio(t, target);

    ctx.save();

    // Wooden & iron soundboard backing
    const boardPadX = 24;
    const boardTop = y - 34;
    const boardH = 66;
    const boardGrad = ctx.createLinearGradient(0, boardTop, 0, boardTop + boardH);
    boardGrad.addColorStop(0, "#291c15");
    boardGrad.addColorStop(1, "#18100c");
    ctx.fillStyle = boardGrad;
    ctx.beginPath();
    ctx.roundRect(x1 - boardPadX, boardTop, len + boardPadX * 2, boardH, 10);
    ctx.fill();

    // Highlight border if selected or locked or flashing
    ctx.lineWidth = isSelected ? 2.4 : 1.5;
    if (flashTimer > 0) {
      ctx.strokeStyle = flashColor;
    } else if (locked) {
      ctx.strokeStyle = "#3ee89c";
    } else if (isSelected) {
      ctx.strokeStyle = "#ffc845";
    } else {
      ctx.strokeStyle = "#4b3428";
    }
    ctx.stroke();

    // Division ruler notches along the soundboard (1/2, 1/3, 1/4, 1/5, 1/6)
    const ticks = [
      { f: 0.5, h: 10 },
      { f: 1 / 3, h: 8 },
      { f: 2 / 3, h: 8 },
      { f: 0.25, h: 7 },
      { f: 0.75, h: 7 },
      { f: 0.2, h: 5 },
      { f: 0.4, h: 5 },
      { f: 0.6, h: 5 },
      { f: 0.8, h: 5 },
      { f: 1 / 6, h: 4 },
      { f: 5 / 6, h: 4 },
      { f: 1 / 7, h: 4 },
      { f: 2 / 7, h: 4 },
      { f: 3 / 7, h: 4 },
      { f: 4 / 7, h: 4 },
      { f: 5 / 7, h: 4 },
      { f: 6 / 7, h: 4 }
    ];
    ctx.strokeStyle = "rgba(255, 200, 120, 0.28)";
    ctx.lineWidth = 1.2;
    ticks.forEach((tk) => {
      const tx = x1 + tk.f * len;
      ctx.beginPath();
      ctx.moveTo(tx, y + 12);
      ctx.lineTo(tx, y + 12 + tk.h);
      ctx.stroke();
    });

    // Subtle target guide glow ONLY in Level 1 Tutorial
    if (LEVELS[state.levelIdx].tutorial && !locked) {
      const targetX = x1 + (target[0] / (target[0] + target[1])) * len;
      ctx.strokeStyle = "rgba(62, 232, 156, 0.45)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(targetX, y - 16);
      ctx.lineTo(targetX, y + 20);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // String Header Labels (Target Ratio + Current Ratio)
    ctx.font = "bold 11px 'Segoe UI', sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#cbb6a6";
    ctx.textAlign = "left";
    ctx.fillText(`STRING ${idx + 1}`, x1 - 12, boardTop + 13);

    // Target ratio badge
    const targetTxt = `TARGET ${target[0]}:${target[1]}`;
    ctx.font = "bold 11px ui-monospace, monospace";
    const tw = ctx.measureText(targetTxt).width + 14;
    ctx.fillStyle = locked ? "rgba(62, 232, 156, 0.18)" : "rgba(255, 200, 69, 0.16)";
    ctx.beginPath();
    ctx.roundRect(x1 + 56, boardTop + 5, tw, 17, 5);
    ctx.fill();
    ctx.fillStyle = locked ? "#63ffba" : "#ffc845";
    ctx.fillText(targetTxt, x1 + 63, boardTop + 14);

    // Current live ratio on right
    ctx.textAlign = "right";
    ctx.fillStyle = locked || res.isTargetMatch ? "#3ee89c" : "#f0dacc";
    const statusRight = locked ? `✓ LOCKED (${target[0]}:${target[1]})` : `NOW ${res.label}`;
    ctx.fillText(statusRight, x2 + 12, boardTop + 14);

    // Tuning Pegs at both ends
    [x1, x2].forEach((px) => {
      ctx.fillStyle = "#8a623c";
      ctx.strokeStyle = "#ffd38a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Vibrating String Segments (Left and Right of Bridge)
    const stringColor = locked
      ? "#4dffb0"
      : res.isTargetMatch
      ? "#ffe169"
      : isSelected
      ? "#ff9642"
      : "#cf7d43";

    drawVibratingSegment(x1, bx, y, vibAmp, vibPhase / Math.max(0.18, t), stringColor);
    drawVibratingSegment(bx, x2, y, vibAmp, vibPhase / Math.max(0.18, 1 - t), stringColor);

    // Movable Mechanical Bridge Saddle
    ctx.save();
    ctx.translate(bx, y);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(-11, -12, 22, 28);

    // Brass saddle body
    const saddleGrad = ctx.createLinearGradient(-10, -14, 10, 14);
    saddleGrad.addColorStop(0, locked ? "#32a875" : isSelected ? "#f0aa42" : "#9c6d41");
    saddleGrad.addColorStop(1, locked ? "#16573b" : "#4a301c");
    ctx.fillStyle = saddleGrad;
    ctx.strokeStyle = locked ? "#7bffca" : isSelected ? "#ffe89e" : "#caa06e";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-10, -14, 20, 28, 4);
    ctx.fill();
    ctx.stroke();

    // Pointer needle down to ruler
    ctx.fillStyle = "#ffe89e";
    ctx.beginPath();
    ctx.moveTo(-4, 14);
    ctx.lineTo(4, 14);
    ctx.lineTo(0, 21);
    ctx.closePath();
    ctx.fill();

    // Rotating mini cogwheel on bridge
    ctx.save();
    ctx.rotate(gearAngle);
    ctx.strokeStyle = "#261710";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5.5, 0);
    ctx.lineTo(5.5, 0);
    ctx.moveTo(0, -5.5);
    ctx.lineTo(0, 5.5);
    ctx.stroke();
    ctx.restore();

    // Center glowing jewel
    ctx.fillStyle = locked ? "#63ffba" : res.isTargetMatch ? "#fff3a6" : "#ff6a1a";
    ctx.beginPath();
    ctx.arc(0, -8, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function drawVibratingSegment(sx, ex, y, amp, phase, color) {
    const segLen = ex - sx;
    if (segLen <= 2) return;
    const steps = Math.max(14, Math.floor(segLen / 8));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = sx + u * segLen;
      const env = Math.sin(u * Math.PI);
      const py = y + Math.sin(phase) * amp * env;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawExitDoor() {
    const d = state.exitDoor;
    const x = d.x - d.w * 0.5;
    const y = d.y - d.h * 0.5;

    ctx.save();

    // Glowing portal interior when unlocked
    if (state.exitUnlocked) {
      const glow = ctx.createRadialGradient(d.x, d.y, 4, d.x, d.y, 62);
      glow.addColorStop(0, "rgba(255, 224, 110, 0.85)");
      glow.addColorStop(0.5, "rgba(255, 115, 29, 0.4)");
      glow.addColorStop(1, "rgba(255, 60, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 62, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iron frame
    ctx.fillStyle = "#17110e";
    ctx.strokeStyle = state.exitUnlocked ? "#ffc845" : "#5a3e30";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, d.w, d.h, 8);
    ctx.fill();
    ctx.stroke();

    // Sliding door slab
    const lift = state.gateOpenProgress * (d.h - 14);
    ctx.fillStyle = state.exitUnlocked ? "#3d2c22" : "#2b1f1a";
    ctx.fillRect(x + 5, y + 5, d.w - 10, d.h - 10 - lift);

    // Rune pips showing how many strings are locked
    const total = state.strings.length;
    const pipGap = Math.min(13, (d.w - 10) / Math.max(1, total));
    const startPipX = d.x - ((total - 1) * pipGap) / 2;
    state.strings.forEach((s, i) => {
      ctx.fillStyle = s.locked ? "#3ee89c" : "#402a22";
      ctx.beginPath();
      ctx.arc(startPipX + i * pipGap, y - 10, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = "bold 10px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = state.exitUnlocked ? "#ffe28a" : "#9c8578";
    ctx.fillText(state.exitUnlocked ? "EXIT OPEN" : "LOCKED", d.x, y + d.h + 14);

    ctx.restore();
  }

  function drawBlacksmith(p) {
    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const bob = Math.sin(p.walkPhase) * 2.2;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 17, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Selection ring if in WALK mode
    if (state.controlMode === "WALK") {
      ctx.strokeStyle = "rgba(255, 200, 69, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 17, 20, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.scale(p.facing, 1);

    // Boots
    const stride = Math.sin(p.walkPhase) * 4;
    ctx.fillStyle = "#261a14";
    ctx.fillRect(-8 + stride, 9, 6, 8);
    ctx.fillRect(2 - stride, 9, 6, 8);

    // Leather smithing apron & tunic
    ctx.fillStyle = p.hurtFlash > 0 ? "#ff4d30" : "#703a24";
    ctx.beginPath();
    ctx.roundRect(-11, -7 + bob, 22, 18, 5);
    ctx.fill();
    ctx.fillStyle = "#3e2217";
    ctx.fillRect(-7, -4 + bob, 14, 15);

    // Head & soot helmet
    ctx.fillStyle = "#e8baa0";
    ctx.beginPath();
    ctx.arc(0, -13 + bob, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Brass goggles
    ctx.fillStyle = "#ffc845";
    ctx.fillRect(1, -16 + bob, 7, 4);
    ctx.fillStyle = "#3ee89c";
    ctx.fillRect(3, -15 + bob, 3, 2);

    // Smith cap
    ctx.fillStyle = "#2d211d";
    ctx.beginPath();
    ctx.arc(0, -15 + bob, 9, Math.PI, 0);
    ctx.fill();

    // Forging Hammer held in hand
    ctx.save();
    ctx.translate(10, 0 + bob);
    ctx.rotate(Math.sin(p.walkPhase * 0.5) * 0.16);
    ctx.fillStyle = "#6e472b";
    ctx.fillRect(-1.5, -12, 3, 16);
    ctx.fillStyle = "#9aa4ad";
    ctx.fillRect(-6, -16, 12, 6);
    ctx.fillStyle = "#ff852e";
    ctx.fillRect(3, -15, 3, 4);
    ctx.restore();

    ctx.restore();
  }

  function drawCharcoalDraft(d) {
    ctx.save();
    ctx.translate(d.x, d.y);

    // Danger outer aura
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, d.r + 10);
    aura.addColorStop(0, "rgba(255, 65, 20, 0.35)");
    aura.addColorStop(0.6, "rgba(25, 20, 22, 0.85)");
    aura.addColorStop(1, "rgba(25, 20, 22, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, d.r + 10, 0, Math.PI * 2);
    ctx.fill();

    // Swirling charcoal smoke lobes
    for (let i = 0; i < 5; i++) {
      const ang = d.swirl + (i * Math.PI * 2) / 5;
      const lx = Math.cos(ang) * (d.r * 0.42);
      const ly = Math.sin(ang) * (d.r * 0.42);
      ctx.fillStyle = i % 2 === 0 ? "rgba(38, 32, 34, 0.9)" : "rgba(58, 48, 46, 0.85)";
      ctx.beginPath();
      ctx.arc(lx, ly, d.r * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing ember core
    ctx.fillStyle = "#ff5a1f";
    ctx.beginPath();
    ctx.arc(0, 0, 5.5 + Math.sin(d.swirl * 2) * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawParticles() {
    state.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawFloatTexts() {
    ctx.save();
    ctx.font = "bold 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    state.floatTexts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.restore();
  }

  function drawCanvasStatusBadge() {
    ctx.save();
    const isWalk = state.controlMode === "WALK";
    const text = isWalk ? "MODE: WALK SMITH (Tab to switch)" : "MODE: TUNE BRIDGE (Tab to walk)";
    ctx.font = "bold 11px 'Segoe UI', sans-serif";
    const w = ctx.measureText(text).width + 20;
    ctx.fillStyle = "rgba(15, 11, 9, 0.84)";
    ctx.strokeStyle = isWalk ? "rgba(62, 232, 156, 0.5)" : "rgba(255, 200, 69, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(14, 10, w, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isWalk ? "#63ffba" : "#ffc845";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 24, 22);
    ctx.restore();
  }

  function renderAnimatedMenuScene() {
    // Animated background workshop on Main Menu
    drawFurnace(175, 342, 1.15);
    drawFurnace(785, 342, 1.15);

    const demoBelt = { x: 90, y: 458, w: 780, h: 44, dir: 1, offset: state.globalTime * 70, reverseFlash: 0 };
    drawConveyorBelt(demoBelt);

    const demoStrings = [
      { index: 0, x1: 150, x2: 810, y: 120, t: 0.5 + 0.14 * Math.sin(state.globalTime * 0.7), target: [1, 1], locked: false, vibAmp: 6, vibPhase: state.globalTime * 22, gearAngle: state.globalTime * 1.5, flashTimer: 0, flashColor: "#ffc845" },
      { index: 1, x1: 150, x2: 810, y: 215, t: 0.333, target: [1, 2], locked: true, vibAmp: 5.5, vibPhase: state.globalTime * 28, gearAngle: 2, flashTimer: 0, flashColor: "#3ee89c" }
    ];
    demoStrings.forEach((ds, i) => drawMonochordString(ds, i));

    drawParticles();
  }

  // --------------------------------------------------------------------------
  // INPUT HANDLING (KEYBOARD & MOUSE)
  // --------------------------------------------------------------------------
  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * W,
      y: ((evt.clientY - rect.top) / rect.height) * H
    };
  }

  function findStringAt(pos) {
    for (let i = 0; i < state.strings.length; i++) {
      const s = state.strings[i];
      if (pos.x >= s.x1 - 24 && pos.x <= s.x2 + 24 && pos.y >= s.y - 34 && pos.y <= s.y + 34) {
        return i;
      }
    }
    return -1;
  }

  canvas.addEventListener("mousedown", (e) => {
    if (state.screen !== GAME_STATES.PLAYING) return;
    const pos = getCanvasPos(e);
    const sIdx = findStringAt(pos);
    if (sIdx !== -1) {
      state.selectedStringIdx = sIdx;
      state.controlMode = "BRIDGE";
      const s = state.strings[sIdx];
      if (!s.locked) {
        state.draggingIdx = sIdx;
        s.t = Math.max(0.08, Math.min(0.92, (pos.x - s.x1) / (s.x2 - s.x1)));
        s.gearAngle = s.t * Math.PI * 6;
        s.vibAmp = 8;
        audio.playPluck(s.t);
      }
      syncHUD();
    } else if (pos.y >= 344) {
      // Clicked on workshop floor -> walk blacksmith smoothly there
      state.player.moveTarget = {
        x: Math.max(48, Math.min(912, pos.x)),
        y: Math.max(368, Math.min(556, pos.y))
      };
    }
  });

  window.addEventListener("mousemove", (e) => {
    if (state.screen !== GAME_STATES.PLAYING) return;
    const pos = getCanvasPos(e);
    if (state.draggingIdx !== -1) {
      const s = state.strings[state.draggingIdx];
      if (s && !s.locked) {
        const nextT = Math.max(0.08, Math.min(0.92, (pos.x - s.x1) / (s.x2 - s.x1)));
        s.gearAngle += (nextT - s.t) * 20;
        s.t = nextT;
        s.vibAmp = 7.5;
        if (state.pluckCooldown <= 0) {
          audio.playPluck(s.t);
          state.pluckCooldown = 0.22;
        }
        syncHUD();
      }
    } else {
      const hov = findStringAt(pos);
      canvas.style.cursor = hov !== -1 || pos.y >= 344 ? "pointer" : "default";
    }
  });

  window.addEventListener("mouseup", () => {
    state.draggingIdx = -1;
  });

  canvas.addEventListener("dblclick", (e) => {
    if (state.screen !== GAME_STATES.PLAYING) return;
    const pos = getCanvasPos(e);
    const sIdx = findStringAt(pos);
    if (sIdx !== -1) {
      state.selectedStringIdx = sIdx;
      confirmSelectedBridge();
    }
  });

  window.addEventListener("keydown", (e) => {
    state.keys.add(e.code);

    if (e.code === "KeyM") {
      toggleSound();
      return;
    }

    if (e.code === "KeyP" || e.code === "Escape") {
      if (state.screen === GAME_STATES.PLAYING) {
        document.getElementById("pause-level-name").textContent = `Level ${LEVELS[state.levelIdx].id} — ${LEVELS[state.levelIdx].name}`;
        setScreen(GAME_STATES.PAUSED);
      } else if (state.screen === GAME_STATES.PAUSED) {
        setScreen(GAME_STATES.PLAYING);
      }
      return;
    }

    if (state.screen !== GAME_STATES.PLAYING) return;

    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "Tab"].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === "Space") {
      confirmSelectedBridge();
    } else if (e.code === "KeyR") {
      startLevel(state.levelIdx, false);
    } else if (e.code === "Tab" || e.code === "KeyF") {
      state.controlMode = state.controlMode === "BRIDGE" ? "WALK" : "BRIDGE";
      showChip(
        state.controlMode === "WALK" ? "Walk Mode: Move blacksmith with WASD / Arrows" : "Bridge Mode: Slide bridge with A/D or Arrows",
        "normal",
        1.8
      );
    } else if (e.code === "KeyQ") {
      state.selectedStringIdx = (state.selectedStringIdx - 1 + state.strings.length) % state.strings.length;
      state.controlMode = "BRIDGE";
      syncHUD();
    } else if (e.code === "KeyE") {
      state.selectedStringIdx = (state.selectedStringIdx + 1) % state.strings.length;
      state.controlMode = "BRIDGE";
      syncHUD();
    } else if (/^Digit[1-6]$/.test(e.code)) {
      const idx = parseInt(e.code.replace("Digit", ""), 10) - 1;
      if (idx < state.strings.length) {
        state.selectedStringIdx = idx;
        state.controlMode = "BRIDGE";
        syncHUD();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    state.keys.delete(e.code);
  });

  // --------------------------------------------------------------------------
  // BUTTON BINDINGS
  // --------------------------------------------------------------------------
  document.getElementById("btn-play").addEventListener("click", () => startLevel(0, true));
  document.getElementById("btn-howto").addEventListener("click", () => setScreen(GAME_STATES.HOWTO));
  document.getElementById("btn-howto-back").addEventListener("click", () => setScreen(GAME_STATES.MENU));
  document.getElementById("btn-howto-play").addEventListener("click", () => startLevel(0, true));
  document.getElementById("btn-levels").addEventListener("click", () => {
    buildLevelGrid();
    setScreen(GAME_STATES.LEVELS);
  });
  document.getElementById("btn-levels-back").addEventListener("click", () => setScreen(GAME_STATES.MENU));
  document.getElementById("btn-menu-sound").addEventListener("click", toggleSound);

  document.getElementById("btn-hud-restart").addEventListener("click", () => startLevel(state.levelIdx, false));
  document.getElementById("btn-hud-pause").addEventListener("click", () => {
    if (state.screen === GAME_STATES.PLAYING) {
      document.getElementById("pause-level-name").textContent = `Level ${LEVELS[state.levelIdx].id} — ${LEVELS[state.levelIdx].name}`;
      setScreen(GAME_STATES.PAUSED);
    } else if (state.screen === GAME_STATES.PAUSED) {
      setScreen(GAME_STATES.PLAYING);
    }
  });
  document.getElementById("btn-hud-sound").addEventListener("click", toggleSound);

  document.getElementById("btn-resume").addEventListener("click", () => setScreen(GAME_STATES.PLAYING));
  document.getElementById("btn-pause-restart").addEventListener("click", () => startLevel(state.levelIdx, false));
  document.getElementById("btn-pause-sound").addEventListener("click", toggleSound);
  document.getElementById("btn-pause-menu").addEventListener("click", () => setScreen(GAME_STATES.MENU));

  document.getElementById("btn-next-level").addEventListener("click", () => {
    const nextIdx = Math.min(LEVELS.length - 1, state.levelIdx + 1);
    startLevel(nextIdx, false);
  });
  document.getElementById("btn-replay-level").addEventListener("click", () => {
    state.score = state.levelStartScore;
    startLevel(state.levelIdx, false);
  });
  document.getElementById("btn-complete-menu").addEventListener("click", () => setScreen(GAME_STATES.MENU));

  document.getElementById("btn-retry").addEventListener("click", () => {
    state.score = state.levelStartScore;
    startLevel(state.levelIdx, false);
  });
  document.getElementById("btn-gameover-menu").addEventListener("click", () => setScreen(GAME_STATES.MENU));

  document.getElementById("btn-play-again").addEventListener("click", () => startLevel(0, true));
  document.getElementById("btn-victory-menu").addEventListener("click", () => setScreen(GAME_STATES.MENU));

  // --------------------------------------------------------------------------
  // MAIN ANIMATION LOOP
  // --------------------------------------------------------------------------
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  buildLevelGrid();
  updateSoundButtons();
  setScreen(GAME_STATES.MENU);
  requestAnimationFrame(loop);
})();
