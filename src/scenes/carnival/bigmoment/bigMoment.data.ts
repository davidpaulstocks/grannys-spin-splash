/**
 * The big bonus moments: one a world, a different one in each world from the one before, so no single
 * moment (the Great Gong was it) is the only big thing that ever happens between bosses. Every number.
 */

/** The moments in the order the worlds meet them: the Garden the parade, the Kitchen the pinata, and round again. */
export const MOMENT_KINDS = ['parade', 'pinata', 'zeppelin', 'gong'] as const;
export type MomentKind = (typeof MOMENT_KINDS)[number];

/** The wave of a round each moment comes in (never the first), and how far into that wave's run, ms. */
export const MOMENT_WAVE: Readonly<Record<MomentKind, number>> = {
  parade: 3,
  pinata: 3,
  zeppelin: 3,
  gong: 4,
};
/** The parade is its wave (docs/PFT_PASS_PLAN_2026-12-24.md item 1): it comes almost at once and the wave is short. */
export const MOMENT_AT_MS: Readonly<Record<MomentKind, number>> = {
  parade: 800,
  pinata: 3200,
  zeppelin: 4500,
  gong: 3000,
};
/** How long the wave waits for a moment before the wash may take it, ms. */
export const MOMENT_HOLD_MS: Readonly<Record<MomentKind, number>> = {
  parade: 6000,
  pinata: 10000,
  zeppelin: 9000,
  gong: 0,
};

/** The target defs the moments throw. */
export const BALLOON_ID = 'bm_balloon';
export const PINATA_ID = 'bm_pinata';
export const ZEPPELIN_ID = 'piggy_zeppelin';
/** Their baked pictures' texture keys. */
export const BALLOON_KEY = 'bm-balloon';
export const PINATA_KEY = 'bm-pinata';

/** The golden balloon parade: a line of balloons on one slow track; pop them all for the jackpot. */
export const PARADE = {
  count: 5,
  sizePx: 160,
  /** Balloons follow each other this far apart, as a multiple of their size (near enough for one splash to reach the next). */
  spacing: 1.28,
  gold: 22,
  /** Extra gold for the first, second... balloon popped: the pay climbs with the count. */
  ladder: [10, 20, 30, 45, 60] as readonly number[],
  jackpot: 260,
  rainCoins: 40,
  confetti: 34,
} as const;

/** The pinata: it swings from a rope, takes this many splashes, and bursts into coins and treats. */
export const PINATA = {
  sizePx: 250,
  splashes: 4,
  gold: 140,
  bonus: 180,
  rainCoins: 32,
  confetti: 40,
  /** What tumbles out, to be splashed for more: never more than these. */
  treats: ['cupcake', 'piggy_bank', 'candyfloss', 'trophy', 'cupcake'] as readonly string[],
  /** The treats fly up and out at these speeds, px/s. */
  popUp: 620,
  spread: 300,
} as const;

/** Every moment's pay grows with the place on the journey, like the Gong's. */
export const MOMENT_PAY_PER_PLACE = 0.04;
