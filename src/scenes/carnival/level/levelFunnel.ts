/** The level's funnel: three fixed names, `lvl/3/start`, `lvl/6/start`, `lvl/9/start`, once a session each. */

import * as poki from '../../../poki';

/** The levels reported. */
export const LEVEL_MARKS = [3, 6, 9] as const;

const _sent = new Set<number>();

/** Level `level` was reached: each mark it is reported the first time in a session. */
export function levelReached(level: number): void {
  for (const m of LEVEL_MARKS) {
    if (level < m || _sent.has(m)) continue;
    _sent.add(m);
    poki.measure('lvl', String(m), 'start');
  }
}

/** Forgets the session's marks (tests). */
export function resetLevelFunnel(): void {
  _sent.clear();
}
