/** The bands of worlds that were left before they were won (a phone turned): a world that starts again soon takes over what it had earned. */

import type { BandState } from './LiveBand';

/** The kept bands of worlds that restarted (a phone turned) and have not been won. */
export const KEPT = new Map<string, { state: BandState; at: number }>();
/** A band is kept this long for a world that starts again. */
export const KEEP_MS = 120_000;
