/**
 * The numbers of round 3 behind the `pay` arm, decided by the program lead on 2026-12-24
 * (docs/CARNIVAL_LAUNCHERS.md, "The ladder floor"): the rapid that walks, the cluster trimmed, the
 * Macaron Blaster's own payload, and the ladder floor. Stages here are the code's (0 to 3): the
 * lead's "stage 2" is the second, index 1.
 */

/** A rapid's burst lands one bomb after another in a short line from the aimed spot on along the throw. */
export const RAPID = {
  /** Its bombs land this far apart, px (a stitch). */
  stepPx: 45,
  /** From this stage (the second) each bomb has a small splash, px before growth. */
  splashStage: 1,
  splashPx: 34,
  /** At most this many bombs a burst (a catalogue count wins when higher than the stage's). */
  maxBurst: 8,
} as const;

/**
 * The Macaron Blaster's own payload, the ladder's last: a volley whose every macaron bursts where it
 * lands into small ones that hop a little way out (a row of small clusters). Nothing else throws it.
 */
export const MACARON = {
  /** Its macarons land this far apart in their row, px (a volley's are 70), kept on the screen. */
  spacingPx: 90,
  /** Small macarons each big one bursts into, and how far they hop against a cluster's bomblets. */
  bomblets: 5,
  hopShare: 0.85,
  /** Each small one's splash, px (the same at every stage, as the trimmed cluster's). */
  bombletSplashPx: 46,
  /** Each big macaron's own splash where it lands, px before growth. */
  splashPx: 45,
} as const;

/** The ladder floor: how far below the launchers before it a launcher may fall, and how it is lifted. */
export const FLOOR = {
  /** A launcher must reach this share of the median of the launchers just before it (after their floors). */
  share: 0.9,
  window: 5,
  /** The last launcher is held to the median of this many best before it, and to the very best when it can be. */
  topCount: 10,
  /** Its own lever, in this order: up to this many more of what it throws, ... */
  moreMax: 2,
  /** ... then every radius it has up to this many times, in these steps, never past `radiusCapPx`, ... */
  splashMax: 1.5,
  splashStep: 0.05,
  radiusCapPx: 320,
  /** ... then its reload down to this share of its beat, in these steps. */
  reloadMin: 0.6,
  reloadStep: 0.05,
  /** A launcher is lifted only when it is short of its floor by more than this share (no rounding-dust lifts). */
  slack: 0.002,
} as const;
