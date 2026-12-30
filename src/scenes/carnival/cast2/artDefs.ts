/** Which target defs' pictures a place fetches: every one, but a gang place fetches only its gang, its loot and the pieces it may throw (no other world's singers or retired cute characters). */

import { isFun, spectacleFor } from '../spectacle/spectacleRules';
import { TARGET_DEFS, type TargetDef } from '../targets.data';
import { GARDEN_LOOT } from '../gang/gang.data';
import { FIELD_OK } from './cast2.data';
import { cast2For } from './castGuard';

export function artDefs(placeId: string): readonly TargetDef[] {
  if (!cast2For(placeId)) return TARGET_DEFS;
  return TARGET_DEFS.filter(
    (d) =>
      !d.boss &&
      d.kind !== 'singer' &&
      (FIELD_OK.includes(d.id) ||
        GARDEN_LOOT.includes(d.id) ||
        (spectacleFor(placeId) && isFun(d.id))),
  );
}
