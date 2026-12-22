/** Every number of the tempo lock (docs/BREAKTHROUGH_STRATEGY.md P2). */

/** Presses older than this are forgotten, ms. */
export const TEMPO_WINDOW_MS = 8000;
export const PACE_FLOOR = 0.6;
export const PACE_CEILING = 1.5;
/** A press interval at (or below) which the pace is the ceiling, and at (or above) which it is the floor, ms. */
export const FAST_INTERVAL_MS = 250;
export const SLOW_INTERVAL_MS = 1500;
/** The pace closes this share of its gap to the target every second ("eased at 10% a second"). */
export const EASE_PER_S = 0.1;
/** The window must cover at least this much time and this many gaps before it is believed (a burst is not a tempo), ms. */
export const MIN_SPAN_MS = 4000;
export const MIN_INTERVALS = 3;
/** With no press for this long the pace holds where it is (idle takes over), ms. */
export const HOLD_AFTER_MS = 5000;
/** Two presses closer than this are one (multi-touch), ms. */
export const MIN_GAP_MS = 60;
/** Reaction and showpiece lengths scale by the inverse of the pace, clamped to this. */
export const REACTION_SCALE_MIN = 0.6;
export const REACTION_SCALE_MAX = 1.4;
