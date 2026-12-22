/** A place boss's picture, fetched with the carnival's own (only that place's, only when the arm is on). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { queuePicture } from '../../../utils/onDemandArt';
import { bossesOn } from './bossesArm';
import { placeBossOf } from './placeBossRules';

export function queueBossArt(scene: Phaser.Scene, placeId: string): void {
  if (!bossesOn()) return;
  const id = placeBossOf(placeId).picture;
  queuePicture(scene, SPRITE_KEYS.visitor(id), SPRITE_KEYS.visitorPath(id));
}
