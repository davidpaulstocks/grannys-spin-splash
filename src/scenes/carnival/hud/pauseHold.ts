/**
 * The pause button's deliberate press (pure, unit-tested): a quick tap, even exactly on the button, never
 * pauses; only a press held for `HOLD_MS` does, with a ring filling round the button as it goes.
 */

/** How long the button must be held to pause, ms. */
export const HOLD_MS = 350;

/** Ring progress 0..1 after `heldMs` of holding. */
export function holdProgress(heldMs: number): number {
  return Math.min(1, Math.max(0, heldMs / HOLD_MS));
}

/** Whether the hold has completed (the pause comes as the finger lifts). */
export function holdDone(heldMs: number): boolean {
  return heldMs >= HOLD_MS;
}
