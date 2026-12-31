/**
 * A throw that is blocked (the villain's shield, his stand, a creature's silver shell), made unmistakably
 * not a hit (owner, 2026-12-31: "make it a bit clearer when a shot is blocked, because it doesn't look or
 * sound that different when a shot hits"). A hit is warm, wet and heavy: gold, a big splat, a thump. A
 * block is cold, hard and bright: white and ice blue, a shield's outline, water thrown back, a clang.
 * Gold is never used here. Every number is in this file.
 */

/** Kill switch (`?blockshow=0` where test links work): false plays a block as it was. */
export const BLOCK_ON = true;
export const BLOCK_PARAM = 'blockshow';

export const BLOCK = {
  /** Over the splats and stamps of a hit (44 to 46). */
  depth: 47,
  /** The star of sparks: its half-size and how it opens, ms. */
  spark: { half: 70, ms: 260, from: 0.45, to: 1.35 },
  /** The shield's outline that swells off the place: its half-size, and how it opens, ms. */
  shield: { half: 62, ms: 400, from: 0.55, to: 1.6 },
  /** On the villain's own shield the outline lies on it and swells off its rim: from and to, over the shield's size. */
  onShield: { from: 1, to: 1.4 },
  /** The water thrown back: how many (fewer on a slow phone), the half-angle of the fan, speed px/s, fall px/s², life ms. */
  water: {
    count: 9,
    lightCount: 4,
    fanRad: 1.05,
    speed: [380, 760] as readonly [number, number],
    fall: 1500,
    ms: 460,
  },
  /** A weaker block (a creature's shell) is drawn this much smaller. */
  small: 0.62,
  /** How many blocks can be on screen at once. */
  pool: 3,
  /** The shield shivers sideways: how long, how far, and how fast. */
  shiver: { ms: 260, px: 11, hz: 26 },
} as const;

/** The clang: a struck plate's partials (frequency over the lowest, level, seconds), then a small high ping. */
export const CLANG = {
  baseHz: 830,
  partials: [
    [1, 0.2, 0.42],
    [1.51, 0.17, 0.34],
    [2.44, 0.14, 0.26],
    [3.93, 0.09, 0.16],
  ] as readonly (readonly [number, number, number])[],
  ping: { hz: 3140, level: 0.13, seconds: 0.22, delayS: 0.085 },
} as const;
