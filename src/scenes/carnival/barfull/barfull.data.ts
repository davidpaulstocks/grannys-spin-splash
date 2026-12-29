/**
 * THE BAR MEANS IT (owner, 2026-12-29: "I reached 24 out of 24, and then it seems to be an endless stream of
 * creatures"). The goal bar reads full the moment the third padlock's mark is reached; from then on nothing new
 * is thrown, the last ones may finish, the stage calms for a beat (the boss's shadow looms) and the boss comes.
 */

/** The kill switch: false (or `?barfull=0` in a test build) is the flow as it was (waves run to their own end). */
export const BARFULL_ON = true;
export const BARFULL_PARAM = 'barfull';

export const BARFULL = {
  /** After the bar is full, how long the last creatures may still be on the wall before the rest go, ms. */
  drainMs: 1200,
  /** The calm that follows (the shadow looms, the heat rises, the band slips off) before the boss, ms. */
  holdMs: 1600,
  /** The bar's "boss incoming" pulse: rate (Hz), scale added to the bar, scale added to the third padlock. */
  pulseHz: 2.2,
  barPulse: 0.05,
  lockPulse: 0.35,
  /** The third padlock's tint while the boss is incoming. */
  lockTint: 0xffe27a,
} as const;
