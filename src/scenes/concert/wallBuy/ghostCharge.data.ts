/** The ghost seat as a water target: how much water buys the musician and how it looks while charging. */

/** Water on the ghost (ms of stream) that buys the seat, and what one landed shot or one blast counts for. */
export const GHOST_BUY_MS = 500;
export const GHOST_PARTICLE_MS = 60;
export const GHOST_TAP_MS = 250;
/** After this long without water the charge drains, and then it drains this many ms of charge per ms. */
export const GHOST_HOLD_MS = 350;
export const GHOST_DECAY_RATE = 1.5;
/** A shot within the ring's radius plus this lands on the ghost; the aim and a press reach this much further. */
export const GHOST_HIT_PAD = 24;
export const GHOST_REACH_PAD = 44;
/** The charge ring is drawn in this many steps (one baked picture each). */
export const GHOST_CHARGE_STEPS = 24;
export const GHOST_CHARGE_PX = 12;
export const GHOST_LOCK_PX = 5;
export const GHOST_LOCK_GAP = 12;
/** Reactions: splashes and short-of-coins wobbles are no closer together than this, ms. */
export const GHOST_SPLASH_GAP_MS = 110;
export const GHOST_SHORT_GAP_MS = 500;
export const GHOST_WOBBLE_DEG = 9;
export const GHOST_WOBBLE_MS = 70;
export const GHOST_PRICE_FLASH_SCALE = 1.35;
export const GHOST_PRICE_FLASH_MS = 160;
export const GHOST_LOCK_FLASH_MS = 260;
