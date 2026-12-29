/**
 * The big charge blast for the 3D Garden (the owner: "I want to see visibly that I am charging up to something
 * impressive, and then I want to feel a dramatically more powerful strike"). Every number of its look is here.
 * An ordinary throw is still one bomb. The charged strike is one huge bomb; at its landing a water-lightning
 * chain leaps from the creature it hit to the ones near it, one arc at a time (the owner allows this in the powerful mode only).
 */

/** The kill switch: false brings back the small ring on the meter and the plain gold bomb with no chain. `?chargebig=0` in a test-link build. */
export const CHARGEBLAST_BIG_ON = true;
export const CHARGEBIG_PARAM = 'chargebig';

/** Charging: the ring round the pouch. */
export const BIG_RING = {
  /** The ring's radius as a share of the shorter side of the view, and its bounds, px. */
  radiusShare: 0.26,
  minPx: 110,
  maxPx: 200,
  strokePx: 16,
  /** Baked frames of the filling arc. */
  steps: 40,
  bakePx: 128,
  beat: 0.08,
  burstScale: 2.1,
  burstMs: 380,
  depth: 71,
  trackAlpha: 0.32,
} as const;

/** Charging: sparks drawn in, the orb, the edges, the rumble. */
export const BIG_FX = {
  /** Spark pool (a phone: the second), sparks a second at the start and end of the build, life ms. */
  sparks: [44, 16],
  sparkRate: [14, 70],
  sparkLifeMs: 480,
  orbScale: 2.6,
  orbAlpha: 0.85,
  vignetteAlpha: 0.5,
  rumble: 0.0042,
  shakeGapMs: 90,
  jitterPx: 9,
  depth: 69.4,
} as const;

/** The super bomb in the air. */
export const BIG_BOMB = {
  coreRadii: 1.9,
  coreAlpha: 1,
  haloRadii: 3.8,
  haloAlpha: 0.95,
  flameRadii: 2.6,
  flameAlpha: 0.7,
  puffEveryMs: 34,
  puffLifeMs: 420,
  depth: 9.6,
  tint: 0xffd25a,
} as const;

/** The strike. */
export const BIG_HIT = {
  holdMs: 70,
  flashAlpha: 0.55,
  flashMs: 200,
  rings: 3,
  ringGapMs: 90,
  ringReach: 2.6,
  ringMs: 620,
  stainRadii: 1.5,
  stainMs: 3200,
  /** Pooled bits thrown out of the landing (a phone: the second number). */
  droplets: [64, 26],
  coins: [26, 12],
  shake: [320, 0.013],
  zoomPunch: 0.045,
  zoomMs: 130,
  word: 'SUPER SPLASH!',
  depth: 20.5,
} as const;

/**
 * The chain at the landing (owner, 2026-12-29: "it's okay to show chain strikes ... in the powerful mode"):
 * from the creature the bomb hit, to the nearest one within reach, and on, one arc at a time.
 */
export const CHAIN = {
  /** Most creatures it leaps to after the first. */
  maxHops: 6,
  /** How near the next creature's centre must be to the last, px (upright, sideways). */
  reachPx: { upright: 200, sideways: 210 },
  /** The wait after the landing before the first leap, ms, and between leaps. */
  startMs: 150,
  gapMs: 110,
  /** The whole chain, from the landing to its flourish, never takes longer than this, ms. */
  totalMs: 1300,
  /** Each leap pays this much more than the last (x), and never more than the cap (x). */
  payStep: 0.12,
  payCap: 1.6,
  /** An arc is drawn this long, ms, and is this wide, px (outer, middle, core). */
  arcMs: 240,
  arcWidths: [26, 12, 5],
  arcSegments: 7,
  arcJitterPx: 20,
  /** New throws wait this long after the last leap, ms. */
  settleMs: 120,
  depth: 20.6,
} as const;

/** The pooled bits (sparks, droplets, glints, puffs). */
export const BIG_POOL = { size: 150, gravity: 1100 } as const;
