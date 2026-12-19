/** When the "move the mouse here" hand shows (pure, unit-tested). */

/** A first-ever desktop launch that has not seen the mouse move for this long (ms) is shown the hand. */
export const MOUSE_COACH_IDLE_MS = 6000;

/** What the rule reads each frame. */
export interface MouseCoachInput {
  /** A finger is the player's pointer (the phone coach owns that case). */
  readonly touch: boolean;
  /** The mouse is off the game canvas. */
  readonly outside: boolean;
  /** The mouse has moved over the game at least once. */
  readonly aimedEver: boolean;
  /** Milliseconds since the place opened. */
  readonly sinceOpenMs: number;
  /** This is the player's very first launch. */
  readonly firstEver: boolean;
}

/** True when the hand should show: the mouse is off the canvas, or a first-ever launch has not seen it move for six seconds. */
export function mouseCoachShows(i: MouseCoachInput): boolean {
  if (i.touch) return false;
  if (i.outside) return true;
  return i.firstEver && !i.aimedEver && i.sinceOpenMs >= MOUSE_COACH_IDLE_MS;
}
