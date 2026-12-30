/** The guests that top up the idle lure's pile: the Garden's plain creatures, and in a place with its own gang that gang's one-hit fodder (no cute strays there). */

import { guardPlace } from '../cast2/castGuard';
import { setOf } from '../worlds/gangSets';
import { LURE_GUEST_IDS } from './idle.data';

/** The guest ids for `place` (pure over its input; the Garden and any place without a gang keep the old list). */
export function lureGuestsFor(place: string | null): readonly string[] {
  const set = place && place !== 'garden' ? setOf(place) : undefined;
  const fodder =
    set?.members.filter((m) => m.role === 'fodder' && m.hp <= 1).map((m) => m.id) ?? [];
  return fodder.length > 0 ? fodder : LURE_GUEST_IDS;
}

/** The guests for the scene that is playing. */
export const lureGuests = (): readonly string[] => lureGuestsFor(guardPlace());
