/** The cold open's one extra picture: the lent blaster's launcher, wanted only when no launcher is won (`prize` off). The villain's own pictures come with the boss's (`bosses/bossLoad.ts`). */

import type Phaser from 'phaser';

import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { queuePicture } from '../../../utils/onDemandArt';
import { rigArtFor } from '../../show/rig/BarrelRig';
import { rigKindFor } from '../../show/rig/rigRules';
import { prizeOn } from '../verb/verbArms';
import { PRIZE } from './coldOpen.data';

/** Queues it on the scene's loader (call where the carnival's own art is queued). */
export function queueColdOpenArt(scene: Phaser.Scene): void {
  if (prizeOn()) return;
  const gun = GUN_DEFS.find((g) => g.id === PRIZE.lendGunId);
  const rig = rigArtFor(PRIZE.lendGunId, rigKindFor(gun?.rarity ?? 'titan'), true);
  queuePicture(scene, rig.key, rig.path);
}
