/** Which hits on a villain are heavy blows: in a duel every hit in the open window, in every world; else every hit on the Garden's (`scareBigRules.ts`). */

import { duelOn } from '../duel/duelOn';
import { blowNow } from '../duel/window/openNow';
import { scareBigAt } from './scareBigRules';

/** Whether a fight at `placeId` may have heavy blows. */
export const mayBeHeavy = (placeId: string): boolean => duelOn() || scareBigAt(placeId);

/** Whether the hit landing now is one. */
export function heavyNow(placeId: string): boolean {
  const blow = blowNow();
  return blow === null ? scareBigAt(placeId) : blow === 'heavy';
}
