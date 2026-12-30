/**
 * BIG FIRE FROM THE FIRST MOMENT (docs/FAST_FIRST_2026-12-30.md). The owner, in the Toy Shop: the big fire, "where you pull
 * down and it charges and shoots, works really well", but he did not notice it in the worlds before: "that should be
 * available from the very first moment you play". The Garden's charged blast (`superbomb/`, `bigcharge/`) already works with
 * every launcher from the first pull; nothing taught it there. This teaches it, wordlessly: the painted hand drags the pouch
 * down, holds while the ring fills and lets go. A tap is still a plain throw. Every number is here.
 */

/** The kill switch: false (or `?bigfire=0` in a test-link build) and the Garden shows no big-fire hand. */
export const BIGFIRE_ON = true;
export const BIGFIRE_PARAM = 'bigfire';

export const BIGFIRE = {
  /** The hand may first come this long into play, and only after this many throws (a tap comes first), ms. */
  startMs: 9000,
  minShots: 3,
  /** It plays only while the player is still throwing: the last throw this recent, ms (an idle player gets the tap lesson). */
  activeMs: 5000,
  /** After a pull is held (even a part one) it waits this long before it may come again, ms. */
  restAfterHoldMs: 6000,
  /** Loops of the gesture in one showing, showings in all, and the rest between two showings, ms. */
  loopsPerShowing: 2,
  showings: 3,
  restBetweenMs: 9000,
  /** One charged blast fired and the lesson is over for good. */
  learnedAfter: 1,
} as const;
