/** Every number of the one-thumb phone control (experiment `control`, arm B): the drag itself fires, there is no FIRE button. */

/** Contact time builds pressure: one press of it for every this many ms the finger stays down (A uses 240 for a held trigger). */
export const THUMB_HOLD_PRESS_MS = 200;
/** Aim newly landing on a different instrument while flowing is a press, at most this often, ms (TapBlast itself waits 110 ms). */
export const THUMB_ENTER_GAP_MS = 220;
/** The same instrument is not a new landing again until the aim has been off it this long, ms. */
export const THUMB_REENTER_MS = 400;
/** One round of the one-thumb coach, ms: rest at the gun, drag out, hold, drag back (no FIRE step). */
export const THUMB_COACH_BEATS = { rest: 500, out: 900, hold: 700, back: 800 } as const;
