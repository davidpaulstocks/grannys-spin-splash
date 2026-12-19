/**
 * The stall breaker (Poki mobile playtest, 2026-12-19: three of ten phones broke the Garden's
 * third padlock, one after 50 s, two never; one Kitchen padlock took 21 s). Nobody may be stuck on a
 * padlock for more than about half a minute: once a padlock has been the only thing left for a
 * while it forgives one more musician every few seconds, and at the last it simply breaks.
 */

/** Index 0, 1, 2 = the first, second and third padlock of a place: the wait (ms) before it starts forgiving more. */
export const STALL_RELAX_FROM_MS: readonly number[] = [15_000, 15_000, 20_000];
/** After that, one more musician is forgiven every this long, ms. */
export const STALL_STEP_MS = 6_000;
/** The wait (ms) at which the padlock simply breaks, with a LUCKY! glint. */
export const STALL_BREAK_MS: readonly number[] = [25_000, 25_000, 30_000];

/** A new place's first padlock: not broken within this long of the place opening, ms... */
export const NEW_PLACE_RELAX_FROM_MS = 12_000;
/** ...it forgives one more musician every this long, ms. */
export const NEW_PLACE_STEP_MS = 4_000;

/** The next chair is lit for this long after a padlock breaks, ms (the first Frenzy and a moment after). */
export const AFTER_BREAK_LIGHT_MS = 20_000;

/** The word on the glint when a padlock breaks by itself. */
export const LUCKY_WORD = 'LUCKY!';

/**
 * The hard cap: a padlock that has been the only thing left breaks at this wait (ms) whatever else
 * happened meanwhile. A purchase starts the forgiving wait over (a player who is buying is playing)
 * but never this clock, so nobody is stuck on one padlock for more than about 40 s.
 */
export const STALL_HARD_MS = 40_000;

/** The LUCKY! pop: its size over the stage's centre, how long it holds and how long it takes to fade, ms. */
export const LUCKY_POP = { scale: 1.6, holdMs: 1_000, fadeMs: 350, depth: 920 } as const;
