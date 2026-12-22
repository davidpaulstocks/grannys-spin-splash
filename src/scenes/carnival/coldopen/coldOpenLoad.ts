/** The cold open's extra pictures: Sir Blowdry himself and the lent blaster's rear view. */

import type Phaser from 'phaser';

import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { drylingPicture } from '../../../entities/dryling/dryling.data';
import { queuePicture } from '../../../utils/onDemandArt';
import { rigArtFor } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import { PRIZE } from './coldOpen.data';

/** Queues both on the scene's loader (call where the carnival's own art is queued). */
export function queueColdOpenArt(scene: Phaser.Scene): void {
  const boss = drylingPicture('boss');
  queuePicture(scene, boss.key, boss.path);
  const gun = GUN_DEFS.find((g) => g.id === PRIZE.lendGunId);
  const rig = rigArtFor(PRIZE.lendGunId, rigKindFor(gun?.rarity ?? 'titan'));
  queuePicture(scene, rig.key, rig.path);
}
