/**
 * A boss that reads at a glance (docs/BOSS_CLEAR_2026-12-30.md). The owner, of the Kitchen's boss: "Looks
 * cheap and unclear. Assume you're trying to show a dazed enemy?" and "It's mainly the like pentagon shapes
 * around that look very random." Dazed, he sways under one ring of gold stars and his weak point calls the
 * next shot in; protected, he stands in one bubble; a missile that will land has one quiet mark on its spot.
 * `BOSSCLEAR_ON = false`, or `?bossclear=0` where test links work, puts everything back as it was.
 */

export const BOSSCLEAR_ON = true;
export const BOSSCLEAR_PARAM = 'bossclear';

/** Dazed: the stars that circle over his head, and how he holds himself. */
export const DAZE = {
  stars: 4,
  starsLight: 3,
  /** The orbit's half-width as a share of his size, and how flat it is seen. */
  orbit: 0.23,
  flat: 0.3,
  turnHz: 0.42,
  /** A star's size px in front and behind, and how fast it spins about its own height. */
  nearPx: 56,
  farPx: 34,
  spinHz: 0.55,
  /** The orbit's middle over his weak point: this many of its radii, but at least this share of his size. */
  liftR: 1.65,
  liftShare: 0.2,
  /** And never lower than this over his middle, for a villain whose weak point is not his face. */
  headShare: 0.36,
  /** The orbit never rises nearer than this to the boss plate, px. */
  underBarPx: 26,
  /** In and out, share a second. */
  easePerS: 5,
  /** He sways this far, rad, this often, and sinks: a squash and a drop as shares of his size. */
  swayRad: 0.075,
  swayHz: 0.5,
  squash: 0.05,
  dropShare: 0.02,
  /** Drawn over him, and behind him. */
  depthNear: 47,
  depthFar: 9.6,
} as const;

/** What wet does to his colours: a touch cooler, where it was a flat grey-blue that hid his face. */
export const WET_TINT = 0xd9ebf7;

/** "Now is your chance": rings that close in on his open weak point, one after another. */
export const CHANCE = {
  rings: 2,
  ringsLight: 1,
  periodS: 1.1,
  /** From and to, in the weak point's radii. */
  from: 1.9,
  to: 1.02,
  alpha: 0.9,
  depth: 12.5,
} as const;

/** The bubble a villain with no henchmen of his own makes his stand in. */
export const BUBBLE = {
  /** Its half-width and half-height as shares of his size. */
  rx: 0.51,
  ry: 0.54,
  inMs: 380,
  popMs: 240,
  popGrow: 0.22,
  /** Its strength as the last throw it can take nears (it is whole at 1). */
  thinTo: 0.6,
  /** A hit's wobble: how deep, how fast, how soon it settles. */
  wobble: 0.09,
  wobbleHz: 5.5,
  settlePerS: 4.5,
  /** It breathes a little while it holds. */
  breathe: 0.012,
  /** Droplets round the rim as it bursts. */
  popDrops: 9,
  popDropsLight: 5,
  depth: 14,
} as const;

/** The mark on the ground where a missile will really come down: one for each, two at most, never two on one spot. */
export const MARK = {
  cap: 2,
  apartPx: 110,
  widthPx: 158,
  /** Where it lies on the missile's last charge, from the play line (0) to Granny's hands (1): on the floor just before the launcher, which would hide it at her hands. */
  along: 0.24,
  /** It fades in over this share of its warning, and is this strong. */
  fadeShare: 0.18,
  alpha: 1,
  depth: 38,
} as const;

/** The harmless ones: this many in the air at most, small and with nothing trailing, so the one that matters is the one seen. */
export const DECOYS = { cap: 3, scale: 0.54, alpha: 0.75 } as const;
