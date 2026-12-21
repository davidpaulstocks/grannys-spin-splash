/** script/'s own numbers (lane 4). The contract's pace constants stay in `../restore.data.ts`. */

/** Padlocks on a cage, and so verses in a place. */
export const PADLOCK_COUNT = 3;
/** The cage-opening beat after padlock three, ms. */
export const CAGE_OPEN_BEAT_MS = 700;
/** The most beats one debug flush may run (a runaway guard). */
export const FLUSH_LIMIT = 400;
/** Water seconds a debug walk pours on the bandleader to bring them back at once. */
export const DEBUG_FLOOD_SECONDS = 1e6;
/** The most debug passes `skipTo` makes over a verse before it gives up. */
export const SKIP_PASS_LIMIT = 8;
