/**
 * The numbers of the Concert's newer ways to move (owner, 2026-12-18: "study Fruit Ninja"): the
 * toss with its hang time, the ricochet, the pendulum and the figure-8, and the big and small
 * instruments. Rules are in kindRules.ts, sizeRules.ts and railRules.ts.
 */

/** A toss: how high it may go, the pace it may rise at (a share above the slide's top speed, since it slows toward the peak), its hang and rest, ms. */
export const TOSS_MAX_PX = 72;
export const TOSS_SPEED_FACTOR = 1.5;
export const TOSS_MIN_RISE_MS = 700;
export const TOSS_HANG_MS = 600;
export const FINGER_TOSS_HANG_MS = 800;
export const TOSS_REST_MS = 2400;
/** The little rise of an instrument hanging at the peak (it floats up a touch and settles), px. */
export const TOSS_HANG_BOB_PX = 3;
/** A hit during the hang is PERFECT and pays this share of the place's third-star figure. */
export const TOSS_PERFECT_PAY_SHARE = 0.004;
/** A toss is drawn this much smaller at the bottom of its stage (never; a toss keeps its size). */
export const TOSS_LAND_PULSE = 0.6;

/** A pendulum: the rope's length, px, and the widest swing each way. */
export const PENDULUM_ROPE_PX = 120;
export const PENDULUM_MAX_RX_PX = 60;

/** The flat box of a ricochet or a figure-8 where an orbit's room is not to be had: its height may be this little and this much, and the width it needs. */
export const FLAT_MIN_RY_PX = 8;
export const FLAT_MAX_RY_PX = 24;
export const FLAT_MIN_RX_PX = 22;

/** A ricochet bounces off the walls of its box, x and y at these rates (not a whole ratio, so it never repeats). */
export const RICOCHET_RATE_Y = Math.SQRT2;
export const RICOCHET_PHASE_Y = 1.3;

/** Seconds a loop takes at base pace, per kind. */
export const LOOP_PERIOD_S = {
  ricochet: 4.6,
  zigzag: 6.4,
  pendulum: 3.4,
} as const;

/** Sizes: a big instrument is this large at most (and never under the least), a small one this, and a small one's quicker pace. */
export const BIG_SIZE_MAX = 1.65;
export const BIG_SIZE_MIN = 1.3;
export const SMALL_SIZE = 0.7;
export const SMALL_PACE = 1.25;
/** Big pays less a hit (it is easy and fills quickly); small pays more. */
export const BIG_PAY = 0.85;
export const SMALL_PAY = 1.25;
/** A gap kept round a big instrument, px, and the fewest seated before any size varies. */
export const SIZE_MARGIN_PX = 4;
export const SIZE_MIN_SEATED = 6;
/** The Garden mixes sizes from its fourth seat (a big, slow target beside two small, quick ones). */
export const GARDEN_SIZE_MIN_SEATED = 4;

/** How many of each size a place has: [bigs, extra smalls], by place index (the last row carries on). A big one's nearest neighbours go small to make room. */
export const SIZE_PLAN: readonly {
  readonly fromPlace: number;
  readonly bigs: number;
  readonly smalls: number;
}[] = [
  { fromPlace: 0, bigs: 1, smalls: 0 },
  { fromPlace: 1, bigs: 0, smalls: 1 },
  { fromPlace: 2, bigs: 0, smalls: 2 },
  { fromPlace: 3, bigs: 1, smalls: 0 },
  { fromPlace: 6, bigs: 1, smalls: 1 },
  { fromPlace: 12, bigs: 2, smalls: 1 },
];
