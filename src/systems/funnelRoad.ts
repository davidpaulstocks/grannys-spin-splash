/**
 * The road's funnel (docs/CARNIVAL_WIN_MOMENT.md, "The road"): two short fixed names, counted in the
 * Breakthrough budget (`funnelBreakthrough.MAX_EVENT_NAMES`; a plain build then names 119 of 120).
 * `road/welcome/start`: a returning player was shown the welcome back (what such a play does next is
 * read from the events after it); `road/band/complete`: a won world completed a band of five singers
 * (the fifth, tenth... place), a mark the per-world funnel does not name past the third world.
 */

import * as poki from '../poki';

/** The welcome back began. */
export function welcomeShown(): void {
  poki.measure('road', 'welcome', 'start');
}

/** Freeing a world completed a band of five (the fifth, tenth... singer, and the last). */
export function bandCompleted(): void {
  poki.measure('road', 'band', 'complete');
}
