/** The early commercial-break gate (docs/WP1_SYSTEMS_2026-12-30.md, opportunity 30): every number and the switch. */

/** The kill switch: false asks for a break at every world's end as before. Test links: `?breakgate=0`. */
export const EARLY_BREAK_GATE = true as boolean;
/** No break is asked until this many worlds are finished (so the first two seams, one and two, never ask). */
export const BREAK_FROM_WORLDS_DONE = 2;
/** ...and not until this much time has passed since the session's first `gameplayStart`, ms. */
export const BREAK_FROM_MS = 180_000;
