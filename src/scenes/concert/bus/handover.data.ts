/**
 * Every number of the hand-over between two places (third padlock to the next place being
 * playable). Times are ms. The next place is built, humming and playing under the ride, the
 * rewards are granted as the ride opens, and the blaster's slam plays over the new place.
 */

/** A press this long after the ride opens (the complete card's first frames) speeds the rest up. */
export const HANDOVER_TAP_FROM_MS = 300;
/** The hand-over from the third padlock to the next place being playable, by design: no press, and after a press. */
export const HANDOVER_BUDGET_MS = 7000;
export const HANDOVER_TAP_BUDGET_MS = 4000;
/** The blaster's slam closes by itself this long after its first frame once a press has sped the hand-over up. */
export const HANDOVER_FAST_REVEAL_MS = 1400;
