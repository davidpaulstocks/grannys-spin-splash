/** The Concert's art gate rules (pure, unit-tested). */

import { PLACE_GATE_CAP_MS, QUIET_RETRY_MS, START_GATE_CAP_MS } from './concertGate.data';

/** The cap for this scene start: the short one at the game's start, the longer one between places. */
export function gateCapMs(firstStart: boolean): number {
  return firstStart ? START_GATE_CAP_MS : PLACE_GATE_CAP_MS;
}

/** True when a failed picture should be asked for again: not yet retried and time enough is left. */
export function retryDue(
  failed: number,
  retried: boolean,
  elapsedMs: number,
  capMs: number,
): boolean {
  return failed > 0 && !retried && elapsedMs + QUIET_RETRY_MS < capMs;
}
