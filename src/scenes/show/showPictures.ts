/**
 * The painted pictures a show fetches when it starts (never at start-up): the place's bandleader,
 * its small Dry-ling, Sir Blowdry, the watering can on the wetness bar and, until the place has
 * been restored once, the chest.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import {
  BANDLEADERS,
  bandleaderFor,
  leaderPictures,
} from '../../entities/bandleader/bandleader.data';
import { drylingPicture } from '../../entities/dryling/dryling.data';
import { smallDrylingFor } from '../../entities/dryling/drylingRules';
import { FIRE_ART } from './pressure/FireButton';
import { rigKindFor } from './rig/rigRules';
import { queuePicture } from '../../utils/onDemandArt';
import type { GunRarity } from '../../entities/gun/gun.types';
import { rigArtFor } from './rig/BarrelRig';
import { queueCagePictures } from './cageArt';
import { CHEST_PICTURES } from './ShowChest';
import { queueRescuedPictures } from './row/buildRow';

/** The Grand Finale's pictures: all twenty-five bandleaders (the hubs wear them). */
export function queueFinalePictures(scene: Phaser.Scene): void {
  for (const leader of BANDLEADERS) queuePicture(scene, leader.spriteKey, leader.path);
}

/** Queues the barrel-view pictures (the hands and blaster from behind). */
function queueRigPictures(scene: Phaser.Scene, gunId: string, rarity: GunRarity): void {
  const art = rigArtFor(gunId, rigKindFor(rarity));
  queuePicture(scene, art.key, art.path);
}

/** Queues the show's pictures on the scene's loader (call from `preload`). `restored`: the place has been restored before; `freed`: its bandleader is out of its cage. */
export function queueShowPictures(
  scene: Phaser.Scene,
  worldId: string,
  restored: boolean,
  freed: boolean,
  gunId: string,
  rarity: GunRarity,
): void {
  queueRescuedPictures(scene, worldId);
  queueRigPictures(scene, gunId, rarity);
  const leader = bandleaderFor(worldId);
  if (leader) {
    for (const pic of leaderPictures(leader, !freed)) queuePicture(scene, pic.key, pic.path);
  }
  // The cage the leader is locked in, until the place has been restored.
  if (!freed) queueCagePictures(scene);
  for (const picture of [drylingPicture(smallDrylingFor(worldId)), drylingPicture('boss')]) {
    queuePicture(scene, picture.key, picture.path);
  }
  queuePicture(scene, FIRE_ART.key, FIRE_ART.path);
  const can = SPRITE_KEYS.mapObject('watering_can');
  queuePicture(scene, can, SPRITE_KEYS.mapObjectPath('watering_can'));
  // The chest opens only when a place is restored for the first time.
  if (!restored) for (const p of CHEST_PICTURES) queuePicture(scene, p.key, p.path);
}
