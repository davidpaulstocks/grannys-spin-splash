/** A place boss's pictures, fetched with the carnival's own (only that place's, only when the arm is on). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { queuePicture } from '../../../utils/onDemandArt';
import { queueAmmoArt } from '../ammo/ammoArt';
import { bossesOn } from './bossesArm';
import { placeBossOf } from './placeBossRules';
import { asVisitorId, villainOf } from './villains.data';

const queueFile = (scene: Phaser.Scene, file: string): void => {
  const id = asVisitorId(file);
  queuePicture(scene, SPRITE_KEYS.visitor(id), SPRITE_KEYS.visitorPath(id));
};

export function queueBossArt(scene: Phaser.Scene, placeId: string): void {
  if (!bossesOn()) return;
  const id = placeBossOf(placeId).picture;
  queuePicture(scene, SPRITE_KEYS.visitor(id), SPRITE_KEYS.visitorPath(id));
  queueAmmoArt(scene, placeId);
  const v = villainOf(placeId);
  if (!v) return;
  for (const f of Object.values(v.poses)) queueFile(scene, f);
  for (const f of v.retinue?.files ?? []) queueFile(scene, f);
  if (v.entrance) queueFile(scene, v.entrance);
}
