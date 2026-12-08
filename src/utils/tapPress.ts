/**
 * What counts as a tap (pure, unit-tested): a press and release that stay put and are quick. It is
 * how a real tap on a touch screen, or a mouse click, is told apart from the press that begins a
 * drag, which moves or is held.
 */

/** A tap is released within this many ms of the press... */
export const TAP_MAX_MS = 250;
/** ...and within this many px of where it was pressed. */
export const TAP_MAX_PX = 12;

/** True when a press held for `ms` that moved `px` between press and release was a tap. */
export function isTapPress(ms: number, px: number): boolean {
  return ms <= TAP_MAX_MS && px <= TAP_MAX_PX;
}
