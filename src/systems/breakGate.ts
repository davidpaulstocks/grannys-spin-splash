/** Whether the game may ask for a commercial break at a seam yet (pure; the data is in `breakGate.data.ts`). */

import { TEST_LINKS_ENABLED, pageSearch } from './testSave';
import { BREAK_FROM_MS, BREAK_FROM_WORLDS_DONE, EARLY_BREAK_GATE } from './breakGate.data';

/** The gate's state: the data switch, off for a test-link page that says `?breakgate=0`. */
export function gateOn(): boolean {
  if (TEST_LINKS_ENABLED && new URLSearchParams(pageSearch()).get('breakgate') === '0')
    return false;
  return EARLY_BREAK_GATE;
}

/**
 * True while a break must not be asked: the gate is on and either fewer than `BREAK_FROM_WORLDS_DONE` worlds
 * are finished or less than `BREAK_FROM_MS` has passed since the first `gameplayStart` (null: none yet).
 */
export function earlyBreakBlocked(
  worldsDone: number,
  msSinceFirstPlay: number | null,
  gate: boolean = gateOn(),
): boolean {
  if (!gate) return false;
  return worldsDone < BREAK_FROM_WORLDS_DONE || (msSinceFirstPlay ?? 0) < BREAK_FROM_MS;
}
