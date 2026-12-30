/** Who hides in a place's scenery: its visitors' cast, but in a gang place its gang's pictures and loot (no cat, no pigeon). */

import { castFor } from '../../../entities/visitor/visitorSchedule';
import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { HIDDEN_CRITTERS } from './cast2.data';
import { cast2For } from './castGuard';

export function hiddenCast(placeId: string): readonly VisitorId[] {
  return cast2For(placeId) ? (HIDDEN_CRITTERS as readonly VisitorId[]) : castFor(placeId);
}
