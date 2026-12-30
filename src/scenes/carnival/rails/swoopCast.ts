/** Which bandleader characters swoop in a place, and the band seat each one's notes come from. */

import { BANDLEADERS } from '../../../entities/bandleader/bandleader.data';
import { DIORAMA_PLACE } from '../../../r3d/diorama/diorama.data';
import { MODELLED_SINGERS } from '../../../r3d/creatures/cast.data';
import { creaturesAsked } from '../../../r3d/creatures/creaturesFlag';
import { cast2For } from '../cast2/castGuard';
import { railIcons } from './railIcons';
import { CAST_STEP, SWOOP_CAST_COUNT } from './swoop.data';

export interface SwoopCharacter {
  /** The bandleader's world id: its pictures are `carn_leader_<id>` (happy) and `carn_leader_sad_<id>` (pencil sketch). */
  readonly id: string;
  /** The place band's seat whose instrument answers each hit, or null when the band has no seat to lend. */
  readonly seat: number | null;
}

/** Where the creatures are modelled, only the singers with a model swoop, so none is a flat picture among them (null: anyone). */
function modelledOnly(placeId: string): readonly string[] | null {
  return placeId === DIORAMA_PLACE && creaturesAsked() ? MODELLED_SINGERS : null;
}

/**
 * Up to `count` characters for `placeId`: bandleaders spread through the journey, never the place's own
 * (it is the one in the cage), each paired with a seat of the place's band.
 */
export function swoopCast(
  placeId: string,
  placeIndex: number,
  count: number = SWOOP_CAST_COUNT,
  among: readonly string[] | null = modelledOnly(placeId),
): SwoopCharacter[] {
  // A gang place throws no friend: another world's bandleader never swoops over its lawn (cast2).
  if (cast2For(placeId)) return [];
  const n = BANDLEADERS.length;
  const seats = railIcons(placeId, count).map((i) => i.seat);
  const out: SwoopCharacter[] = [];
  for (let k = 1; out.length < count && k < n; k++) {
    const leader = BANDLEADERS[(placeIndex + k * CAST_STEP) % n];
    if (!leader || leader.worldId === placeId) continue;
    if (among && !among.includes(leader.worldId)) continue;
    out.push({
      id: leader.worldId,
      seat: seats.length ? (seats[out.length % seats.length] ?? null) : null,
    });
  }
  return out;
}
