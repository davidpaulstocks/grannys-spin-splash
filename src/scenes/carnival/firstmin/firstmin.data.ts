/**
 * THE FIRST MINUTE FOR A FINGER (docs/GARDEN_FIRSTMINUTE_2026-12-30.md). Poki's fit test: 71% of players are on phones and leave in the
 * Garden's first wave after a few finger hits, or at the wave-1 win. A first-ever player's first Garden is made easy to land a first hit in
 * (big, slow, central creatures past the depth floor), pops a reward at the first hit, runs from the wave-1 win into wave 2 inside about
 * a second and a half, and shows a smaller, fainter landing mark under a finger. Every number is here; `?firstmin=0` (test links) or
 * `FIRSTMIN_ON = false` gives the opening as it was.
 */

/** The kill switch. */
export const FIRSTMIN_ON = true;
export const FIRSTMIN_PARAM = 'firstmin';

export const FIRSTMIN = {
  /** The first creatures of the first-ever wave: this many are big, slow and stand in the thumb-friendly middle of the allowed zone. */
  friendly: {
    count: 3,
    /** On top of a placed creature's own slow pace (`GIFT_SPEED_SCALE` 0.35 in `TargetField`), as a multiple of the wave's speed. */
    speedMul: 1.4,
    /** Bigger by this much (the hit circle follows the size). */
    sizeMul: 1.3,
    /** Where they stand: shares of the lanes' width from the left, and of their depth from the back line (1 is the near floor, so never nearer than allowed). */
    x: [0.34, 0.66],
    y: [0.62, 0.88],
    /** Only these paths are steady enough to be placed so (an arc or a riser would fall away from the spot). */
    behaviours: ['sway', 'hover', 'drift', 'orbit', 'bounce'],
  },
  /** The peek lesson: bigger, and out of a bush only when the bush is this near the middle (a share of the lanes' width), else it rises over the launcher. */
  lesson: { sizeMul: 1.25, bushMaxOffShare: 0.16 },
  /** The wave stands back while the first creature is alone, at most this long, ms (it was 4500). */
  holdWavesMs: 3000,
  /** The first splash of the session: a ring, coins and a chord (a lesson's own cheer is not doubled). */
  firstHit: { coins: 7, gold: 25, ring: 1.6, freezeMs: 60, accentStep: 3 },
  /** An earned padlock waits at most this long for the stage to be quiet while the first-ever opening is live, ms: the wave-1 win pays at once. */
  lockWaitMs: 250,
  /** A finger's landing mark: its size and its opacity as shares of a mouse's. */
  finger: { markScale: 0.7, markAlpha: 0.62 },
} as const;

/** The payoff when wave 1 is cleared, tightened (the owner's rule: a beat of at most a second and a half, the next wave arriving at once). Same fields as `PAYOFF`. */
export const PAYOFF_FAST = {
  afterLockMs: 100,
  waitLockMaxMs: 400,
  hardMaxMs: 1400,
  swoopMs: 240,
  tapsAtMs: [250, 420] as readonly number[],
  tapMs: 120,
  rattlePx: 6,
  rattleMs: 160,
  bannerAtMs: 480,
  bannerWaitMs: 400,
  exitFromMs: 640,
  exitToMs: 1000,
  releaseAtMs: 0,
} as const;

/** The breather after wave 1 of the first-ever Garden, ms (it was 600). */
export const FIRST_BREATHER_MS = 150;
