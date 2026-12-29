/** The gang's target defs (weight 0 and minWave 99 in the global table: only a gang place draws them, `gangRules.ts`). */

import type Phaser from 'phaser';

import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { SPRITE_KEYS } from '../../../assets/keys';
import { queuePicture } from '../../../utils/onDemandArt';
import { regularFlungPath, regularKey, regularFlungKey, regularPath } from '../regulars';
import type { BehaviourId, TargetArt, TargetDef } from '../targets.data';
import { GARDEN_GANG, GARDEN_LOOT, type GangMember } from './gang.data';

const artOf = (m: GangMember): TargetArt =>
  m.art.type === 'regular'
    ? { type: 'regular', id: m.art.id }
    : { type: 'visitor', id: m.art.id as VisitorId };

const defOf = (m: GangMember): TargetDef => ({
  id: m.id,
  art: artOf(m),
  kind: m.kind,
  behaviour: m.behaviour as BehaviourId,
  size: m.size,
  hp: m.hp,
  shield: 0,
  speed: m.speed,
  gold: m.gold,
  minWave: m.minWave,
  weight: m.weight,
  ...(m.art.type === 'regular' ? { flung: regularFlungKey(m.art.id) } : {}),
});

/** Every gang member's def, for the place-cast lookup and the family pools. */
export const GANG_TARGETS: readonly TargetDef[] = GARDEN_GANG.map(defOf);

export const GANG_IDS: readonly string[] = GARDEN_GANG.map((m) => m.id);

/** Queues the pictures of the gang of `placeId` (a no-op for a place with none). */
export function queueGangArt(scene: Phaser.Scene, placeId: string): void {
  if (placeId !== 'garden') return;
  for (const m of GARDEN_GANG) {
    if (m.art.type === 'regular') {
      queuePicture(scene, regularKey(m.art.id), regularPath(m.art.id));
      queuePicture(scene, regularFlungKey(m.art.id), regularFlungPath(m.art.id));
    } else {
      const id = m.art.id as VisitorId;
      queuePicture(scene, SPRITE_KEYS.visitor(id), SPRITE_KEYS.visitorPath(id));
    }
  }
  for (const id of GARDEN_LOOT)
    queuePicture(
      scene,
      SPRITE_KEYS.visitor(id as VisitorId),
      SPRITE_KEYS.visitorPath(id as VisitorId),
    );
}
