/**
 * RUSH's event names, all retired (it is off): `rush-on|off/alive-60|180/start` (the session's survival
 * marks, tagged by its own arm only) and `rush/hit/start` (the first heart lost to a wave bomb).
 */

import * as poki from '../../../poki';
import type { RushArm } from './rushRules';

const sent = new Set<string>();
const RUSH_ALIVE_RETIRED = true;

/**
 * A survival mark for the session's arm: RETIRED 2026-12-25 (docs/UPLIFT2_2026-12-25.md section 3: RUSH
 * was neutral, and its four names make room for the heist's). Sends nothing; kept so callers need no edit.
 */
export function rushAlive(arm: RushArm, seconds: number): void {
  if (RUSH_ALIVE_RETIRED) return;
  const name = `alive-${seconds}`;
  const key = `${arm}/${name}`;
  if (sent.has(key)) return;
  sent.add(key);
  poki.measure(`rush-${arm}`, name, 'start');
}

/**
 * The first heart lost to a wave bomb: RETIRED 2026-12-28 (`RUSH_ON` is false, so it was never sent); its
 * name went to the HUD arm (`hud/hudLeanFunnel.ts`). Kept so callers need no edit.
 */
export function rushHit(): void {
  // deliberately silent
}

/** Forgets what was sent (tests). */
export function resetRushFunnel(): void {
  sent.clear();
}
