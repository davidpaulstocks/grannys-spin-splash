/**
 * RUSH's five event names, never invented elsewhere: `rush-on|off/alive-60|180/start` (the session's
 * survival marks, tagged by its own arm only) and `rush/hit/start` (the first heart lost to a wave bomb).
 */

import * as poki from '../../../poki';
import type { RushArm } from './rushRules';

const sent = new Set<string>();
let hitSent = false;

/** A survival mark for the session's arm (once each). */
export function rushAlive(arm: RushArm, seconds: number): void {
  const name = `alive-${seconds}`;
  const key = `${arm}/${name}`;
  if (sent.has(key)) return;
  sent.add(key);
  poki.measure(`rush-${arm}`, name, 'start');
}

/** The first heart lost to a wave bomb this session. */
export function rushHit(): void {
  if (hitSent) return;
  hitSent = true;
  poki.measure('rush', 'hit', 'start');
}

/** Forgets what was sent (tests). */
export function resetRushFunnel(): void {
  sent.clear();
  hitSent = false;
}
