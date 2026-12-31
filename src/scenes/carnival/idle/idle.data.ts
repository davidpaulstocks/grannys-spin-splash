/** Every number of "idle is the show" (docs/BREAKTHROUGH_STRATEGY.md P1): the rung times and how the creatures behave. */

/** Stillness, ms since the last input, at which each rung begins. */
export const IDLE_RUNG_MS = {
  notice: 1000,
  tiptoe: 2000,
  lure: 2500,
  fire: 4000,
} as const;

/** The pointer must travel this far, px, from where it rested to count as input (a hand's tremor is not). */
export const STILL_PX = 6;
/** The lure may start at most once in this long, ms. */
export const LURE_COOLDOWN_MS = 12000;
/** The lure's shot pays this share of the usual gold, for this long after it. */
export const LURE_PAY_SCALE = 0.5;
export const LURE_PAY_HOLD_MS = 3500;

/** Creatures that creep up on the crosshair at the tiptoe rung (the nearest and two more). */
export const TIPTOE_COUNT = 3;
export const TIPTOE_STRENGTH = 0.28;
export const TIPTOE_SPACING_PX = 110;
/** The prod: once a tiptoer is this close (a share of the spacing) it nudges the crosshair. */
export const PROD_NEAR_SHARE = 1.4;
export const LURE_STRENGTH = 1;
/** Pile spacing, as a multiple of the actors' average hit radius, so their circles overlap and a flung one knocks the next. */
export const LURE_SPACING_HIT_SHARE = 1.15;
/** Creatures that did not get flung drift off at this speed, px/s, once the shot is gone. */
export const AFTER_SHOT_DRIFT_PX_S = 150;
/** A cancelled stare, tiptoe or lure scatters at this speed, px/s. */
export const SCATTER_PX_S = 700;
/** The hop of a creature noticing the crosshair. */
export const NOTICE_HOP = { dx: 0, dy: -1 } as const;
/** How long after the lure's shot the chain is measured, ms. */
export const CHAIN_WATCH_MS = 3000;

/** Fastest a lured creature travels, px/s, at strength 1. */
export const ATTRACT_MAX_PX_S = 520;
/** Where the golden-angle spiral that makes the pile starts to grow, rad per slot. */
export const GOLDEN_ANGLE = 2.399963;

/** The lure's pile is topped up with these guests (one-hit plain creatures) until it has this many. */
export const LURE_MIN_PILE = 6;
export const LURE_GUEST_IDS: readonly string[] = [
  'rubber_duck',
  'seagull',
  'balloons',
  'pigeon',
  'bananas',
];
/**
 * The idle show's own throw (and the knock-chain it starts) at the fourth second of stillness. OFF (the owner, 2026-12-31:
 * "projectiles were shot automatically... you want the player to initiate it"): the pile gathers and wanders off, and a
 * throw only ever follows a press, a pull's release or a tap. `true` restores the old automatic lure shot.
 */
export const IDLE_AUTO_SHOT = false;
/** The pile goes off one creature at a time, this far apart, ms: a chain the shot started and the knocks carry on. */
export const CASCADE_GAP_MS = 110;
