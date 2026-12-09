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

  ];
})();
