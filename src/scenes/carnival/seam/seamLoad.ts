/** The thief's painted picture, fetched with the carnival's own (only when his arm is on). */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { queuePicture } from '../../../utils/onDemandArt';
import { seamOn } from './seamArm';
import { THIEF_ID } from './seam.data';

export function queueSeamArt(scene: Phaser.Scene): void {
  if (!seamOn()) return;
  queuePicture(scene, SPRITE_KEYS.visitor(THIEF_ID), SPRITE_KEYS.visitorPath(THIEF_ID));
}
