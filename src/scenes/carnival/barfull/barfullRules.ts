/** The full bar's rules (pure, unit-tested): when the bar is full, what the director does with it, and how soon the boss comes. */

import { LOCK_ROUND_SCALE } from '../arc.data';
import { lockMarks } from '../gardenlen/lockMarks';
import { BARFULL, BARFULL_PARAM } from './barfull.data';

/** Whether the rule is on: the switch, and `?barfull=0` in a test build. */
export function barfullOn(on: boolean, search: string, links: boolean): boolean {
  return on && !(links && new URLSearchParams(search).get(BARFULL_PARAM) === '0');
}

/** The lock progress that fills the bar in lap `round` (0-based): the last padlock's mark. */
export function fullMark(round: number): number {
  const marks = lockMarks().thresholds;
  const last = marks[marks.length - 1] ?? Infinity;
  return last * (1 + LOCK_ROUND_SCALE * round);
}

/** The bar is full (its counter reads goal / goal). */
export function barIsFull(progress: number, round: number): boolean {
  return progress >= fullMark(round);
}

/** What the wave director does this frame: carry on, throw nothing and let the last ones finish, or go quiet for the boss. */
export type GateStep = 'run' | 'drain' | 'calm';

/** `fullMs` is how long the bar has been full (null: it is not); `alive` the creatures still on the wall. */
export function gateStep(fullMs: number | null, alive: number): GateStep {
  if (fullMs === null) return 'run';
  return alive <= 0 || fullMs >= BARFULL.drainMs ? 'calm' : 'drain';
}

/** Whether the boss may come: after a full bar the calm's own short hold; otherwise the old rule (an empty wall, or the cap). */
export function bossDue(
  fromFull: boolean,
  calmMs: number,
  emptyMs: number,
  old: { calmMs: number; maxMs: number },
): boolean {
  return fromFull ? calmMs >= lockMarks().holdMs : emptyMs >= old.calmMs || calmMs >= old.maxMs;
}

/** The longest a full bar waits for its boss, ms (the drain, then the calm). */
export const MAX_FULL_TO_BOSS_MS = BARFULL.drainMs + BARFULL.holdMs;

/** The pulse of the bar and its third padlock at `ms` while the boss is incoming: 0 to 1. */
export function incomingPulse(ms: number): number {
  return 0.5 + 0.5 * Math.sin(ms * 0.001 * BARFULL.pulseHz * Math.PI * 2);
}
