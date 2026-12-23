/** What the carnival fetches before its first frame: the place's backdrop, the blaster's rear view, every target picture, the rescued bandleader. */

import { FIRE_PICTURE } from './controls/FireBtn';
import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { queueGunArt } from '../../entities/gun/gunArtLoader';
import type { GunDef } from '../../entities/gun/gun.types';
import { preloadWorldBackground } from '../../entities/world/worldBackgrounds';
import { queueCoinArt } from '../../ui/coinArt';
import { queuePicture } from '../../utils/onDemandArt';
import { rigArtFor } from '../show/rig/BarrelRig';
import { rigKindFor } from '../show/rig/rigRules';
import { CAGE_PICTURES } from '../show/cageArt';
import { queueBossArt } from './bosses/bossLoad';
import { placeIndexOf } from './rails/railIcons';
import { swoopCast } from './rails/swoopCast';
import { queueSeamArt } from './seam/seamLoad';
import { queueSetPieceArt } from './setpiece/setPieceTargets';
import { queuePlaceCastArt } from './waves/placeCastTargets';
import {
  bossHurtKey,
  bossHurtPath,
  regularFlungKey,
  regularFlungPath,
  regularKey,
  regularPath,
} from './regulars';
import { TARGET_DEFS, targetDef, type TargetArt } from './targets.data';

export const leaderKey = (placeId: string): string => `carn_leader_${placeId}`;
/** The pencil-sketch picture of a bandleader: the dormant look of a singer. */
export const leaderSketchKey = (placeId: string): string => `carn_leader_sad_${placeId}`;

/** The texture key of a target's idle picture. */
export function targetKey(art: TargetArt): string {
  if (art.type === 'visitor') return SPRITE_KEYS.visitor(art.id);
  if (art.type === 'baked') return art.key;
  return art.type === 'regular' ? regularKey(art.id) : leaderKey(art.id);
}

/** Queues every picture on the scene's loader. */
export function queueCarnivalArt(scene: Phaser.Scene, placeId: string, gun: GunDef): void {
  const rig = rigArtFor(gun.id, rigKindFor(gun.rarity), true);
  queuePicture(scene, rig.key, rig.path);
  queueSeamArt(scene);
  queueCoinArt(scene);
  queueBossArt(scene, placeId);
  queueSetPieceArt(scene, placeId);
  queuePlaceCastArt(scene, placeId);
  for (const p of CAGE_PICTURES) queuePicture(scene, p.key, p.path);
  const art = targetDef('boss_bloomers').art;
  if (art.type === 'visitor')
    queuePicture(scene, SPRITE_KEYS.visitor(art.id), SPRITE_KEYS.visitorPath(art.id));
  queueGunArt(scene, [gun.id]);
  queuePicture(scene, FIRE_PICTURE.key, FIRE_PICTURE.path);
  preloadWorldBackground(scene, placeId);
  for (const d of TARGET_DEFS) {
    if (d.art.type === 'visitor') {
      queuePicture(scene, SPRITE_KEYS.visitor(d.art.id), SPRITE_KEYS.visitorPath(d.art.id));
      if (d.hurt) queuePicture(scene, bossHurtKey(d.art.id), bossHurtPath(d.art.id));
    } else if (d.art.type === 'regular') {
      queuePicture(scene, regularKey(d.art.id), regularPath(d.art.id));
      queuePicture(scene, regularFlungKey(d.art.id), regularFlungPath(d.art.id));
    } else if (d.art.type === 'leader') {
      queuePicture(scene, leaderKey(d.art.id), `sprites/bandleaders/${d.art.id}.webp`);
      queuePicture(scene, leaderSketchKey(d.art.id), `sprites/bandleaders/${d.art.id}_sad.webp`);
    }
  }
  queuePicture(scene, leaderKey(placeId), `sprites/bandleaders/${placeId}.webp`);
  for (const c of swoopCast(placeId, placeIndexOf(placeId))) {
    queuePicture(scene, leaderKey(c.id), `sprites/bandleaders/${c.id}.webp`);
    queuePicture(scene, leaderSketchKey(c.id), `sprites/bandleaders/${c.id}_sad.webp`);
  }
}
