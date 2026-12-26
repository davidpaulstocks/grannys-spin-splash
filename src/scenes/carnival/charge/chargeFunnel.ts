/**
 * One funnel name for the charged blast (`charge/hold/start`): sent once a page session, the first time a
 * pull is held still for `CHARGE_HOLD_MARK_MS` (playtest of build 25f: nothing said whether anyone ever
 * held a pull). It took the place of the hidden egg's `loop/egg/start` in the 120-name budget.
 */

import * as poki from '../../../poki';

/** A pull held still this long counts as a hold, ms. */
export const CHARGE_HOLD_MARK_MS = 400;

let sent = false;

/** A pull has been held still for `stillMs`: the first time it reaches the mark, the event goes. */
export function chargeHeld(stillMs: number): void {
  if (sent || stillMs < CHARGE_HOLD_MARK_MS) return;
  sent = true;
  poki.measure('charge', 'hold', 'start');
}

/** Tests: forget it was sent. */
export function resetChargeFunnel(): void {
  sent = false;
}
