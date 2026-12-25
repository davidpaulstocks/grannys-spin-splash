/** The literal level-up's pure rules (unit-tested by `tests/unit/levelLiteral.test.ts`): when its badge may show, and which powers carry a number. */

import type { LevelGift } from './level.data';

/** What a level-up owed does now: show its badge, wait for the stage to clear, or play with no badge (launcher only). */
export type BadgeChoice = 'badge' | 'wait' | 'plain';

/** `clear`: no chain stamp or banner is up; `waitedMs`: how long it has already waited for one to go. */
export function badgeChoice(clear: boolean, waitedMs: number, maxMs: number): BadgeChoice {
  if (clear) return 'badge';
  return waitedMs < maxMs ? 'wait' : 'plain';
}

/** Whether a power's badge carries its "+N%": only the ones that grow by a share (a pass-through or a bounce is a picture alone). */
export function showsNumber(gift: LevelGift): boolean {
  return gift === 'size' || gift === 'reload' || gift === 'reach';
}
