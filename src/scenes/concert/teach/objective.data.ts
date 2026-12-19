/** The objective rule's numbers. */
export const OBJECTIVE = {
  /** A pop-up in flight is the objective during the opening script, ms of play. */
  popupUntilMs: 60000,
  /** The hand and ring aim this far (s) ahead of a moving target. */
  leadS: 0.25,
  /** The aim counts as settled on the objective within this many px of its centre... */
  settlePx: 70,
  /** ...for this long (ms), after which the hand goes away. */
  settleMs: 500,
  /** A quiet instrument is only pointed at if it is at least this share as big as the biggest quiet one. */
  bigShare: 0.8,
  /** The hand follows a moving objective, easing to it within this many ms. */
  followMs: 300,
} as const;
