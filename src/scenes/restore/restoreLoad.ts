/**
 * What `RestoreScene` fetches before its first frame (LEAD ONLY): the blaster and its rear view,
 * Granny, the place's backdrop, its bandleader and cage, the Dry-lings, the chest and the band's
 * painted instruments. Everything has a baked stand-in, so the art gate never waits past its cap.
 */

import type Phaser from 'phaser';

import { queueGrannyPoses } from '../../entities/granny/grannyArtLoader';
import { queueGunArt } from '../../entities/gun/gunArtLoader';
import type { GunDef } from '../../entities/gun/gun.types';
import { preloadWorldBackground } from '../../entities/world/worldBackgrounds';
import { queuePicture } from '../../utils/onDemandArt';
import { queueSeatIcons } from '../concert/concertLoad';
import { rigArtFor } from '../show/rig/BarrelRig';
import { rigKindFor } from '../show/rig/rigRules';
import { queueShowPictures } from '../show/showPictures';

/** Queues the place's pictures on the scene's loader (the art gate starts it). */
export function queueRestoreArt(
  scene: Phaser.Scene,
  worldId: string,
  gun: GunDef,
  grannyId: string,
): void {
  // The rig first: Granny's hands are on screen from the first frame (wave 3).
  const rig = rigArtFor(gun.id, rigKindFor(gun.rarity));
  queuePicture(scene, rig.key, rig.path);
  queueGunArt(scene, [gun.id]);
  queueGrannyPoses(scene, grannyId);
  // Never restored and never freed: the sad picture, the cage and the chest are all wanted.
  queueShowPictures(scene, worldId, false, false, gun.id, gun.rarity);
  preloadWorldBackground(scene, worldId);
  queueSeatIcons(scene, worldId);
}
