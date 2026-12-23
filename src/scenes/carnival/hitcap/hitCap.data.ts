/**
 * Every number of the hit cap (owner, 2026-12-23: "There should be a MAXIMUM number of times you hit
 * them before they spin off the stage"): no creature but a boss ever takes more than `max` splashes,
 * a strong launcher finishes the heavy ones a splash sooner, and nothing stays on the stage for ever.
 */

export const HIT_CAP = {
  /** The most splashes (shield included) any creature but a boss ever takes. */
  max: 4,
  /** From this launcher stage (0 the starter's to 3 the ladder's top) a creature that takes more than one splash takes one fewer. */
  cutFromStage: 2,
  /** How many splashes a strong launcher takes off (never below one, never below its shield and one). */
  cut: 1,
  /** A creature still on the stage after this many seconds leaves by itself, unpaid (a wave can never stall on it). */
  stageTimeoutS: 25,
} as const;

/** The swooper's spin-off when its last splash lands: how long, how fast up and across (px/s), its turn (rad/s) and its swell. */
export const SWOOP_EXIT = {
  seconds: 0.95,
  up: 820,
  across: 620,
  gravity: -700,
  spin: 18,
  swell: 0.35,
  /** Seconds between gold stars left behind it. */
  streakEveryS: 0.035,
  /** Stars and coins thrown at the moment it is sent off. */
  stars: 18,
  coins: 14,
} as const;
