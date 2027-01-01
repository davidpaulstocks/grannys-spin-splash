/** Every number of `tapfirst` (docs/WP3_TAPFIRST_2026-12-30.md): a finger is taught to tap first, and the pull comes later as the big shot. */

/** The kill switch: false (or `?tapfirst=0` in a test build) and everything is as before. */
export const TAPFIRST_ON = true;
export const TAPFIRST_PARAM = 'tapfirst';
/** Deal the arm 50/50 to players whose first pointer is a finger (saved in the player's file); off, every finger player has the tap lesson and nothing is sent. */
export const TAPFIRST_DEALT = false as boolean;

export const TAPFIRST = {
  /** A tap throws to the touched creature at any depth of the lawn up to this share (it was 0.8 in `TOUCHFIX`; past 1 is sky and fence). */
  tapExactMaxDepth: 1,
  /** The pull is shown once, after this much live play, if the player has not pulled yet. */
  pullAtMs: 20000,
  /** It waits this long past that for a creature that stands still, then is shown on the best one it has. */
  pullWaitStillMs: 8000,
  /** A creature that moved less than this many logical px over the last `stillWindowMs` is still. */
  stillPx: 6,
  stillWindowMs: 500,
  /** A drag at least this long (logical px) from the press counts as a pull. */
  pulledPx: 40,
  /** The survival marks of the arm, seconds of live play. */
  marksS: [15, 30, 60, 180],
} as const;

/** The tap lesson's loop, ms: the hand rises to the creature, presses, the drop flies, the creature flashes. */
export const TAP_TEACH = {
  cycleMs: 2400,
  fadeInMs: 300,
  riseToMs: 800,
  pressToMs: 1000,
  boltToMs: 1350,
  flashToMs: 1850,
  /** How far below the creature the hand starts, logical px. */
  startBelowPx: 90,
} as const;
