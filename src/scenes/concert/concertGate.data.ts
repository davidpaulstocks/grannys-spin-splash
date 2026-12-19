/** How long the Concert's scene start may wait for its pictures (a slow link must never mean a blank page). */

/** The hard cap at the game's start, ms: after it the place is built with baked stand-ins. */
export const START_GATE_CAP_MS = 3000;
/** The cap when moving between places, ms. */
export const PLACE_GATE_CAP_MS = 6000;
/** A picture that failed is asked for once more after this pause, ms, and only if the cap has not passed. */
export const QUIET_RETRY_MS = 400;
