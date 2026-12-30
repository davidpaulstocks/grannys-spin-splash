/**
 * What the carnival fetches. Before its first frame only what the first seconds show (the place's
 * backdrop, the launcher, the cage and its singer, the villain of the cold open and the first wave's
 * creatures: `queueCarnivalFirstArt`); everything else (every other target picture, the set pieces,
 * the swooping singers) is fetched behind the play (`queueCarnivalArt`, started by `loadRestBehind`).
 * The mobile playtest of 2026-12-23 met 2 to 5 s of blank page and an empty garden while all of it loaded.
 */

import { FIRE_PICTURE } from './controls/FireBtn';
import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { queueGrannyPoses } from '../../entities/granny/grannyArtLoader';
import { queueGunArt } from '../../entities/gun/gunArtLoader';
import { artIdOf } from './launchers/catalogRules';
import { newArtAmmo } from './launchers/art/newArtRules';
import type { GunDef } from '../../entities/gun/gun.types';
import { preloadWorldBackground } from '../../entities/world/worldBackgrounds';
import { featureOn } from '../../systems/featureSwitch';
import { whenLoadingScreenGone } from '../../systems/loadingScreen';
import { saveManager } from '../../systems/SaveManager';
import { TEST_LINKS_ENABLED } from '../../systems/testSave';
import { queueCoinArt } from '../../ui/coinArt';
import { queuePicture } from '../../utils/onDemandArt';
import { rigArtFor } from '../show/rig/BarrelRig';
import { rigKindFor } from '../show/rig/rigRules';
import { CAGE_PICTURES } from '../show/cageArt';
import { queueBossArt } from './bosses/bossLoad';
import { queuePadlockBreak, queuePadlockStart } from './goal/padlockPictures';
import { placeIndexOf } from './rails/railIcons';
import { swoopCast } from './rails/swoopCast';
import { artDefs } from './cast2/artDefs';
import { queueSeamArt } from './seam/seamLoad';
import { queueSetPieceArt } from './setpiece/setPieceTargets';
import { queueStandIns } from './standins/standInPictures';
import { queueGangArt } from './gang/gangDefs';
import { queuePlaceCastArt } from './waves/placeCastTargets';
import { themeFor } from './waves/waveRules';
import {
  bossHurtKey,
  bossHurtPath,
  regularFlungKey,
  regularFlungPath,
  regularKey,
  regularPath,
} from './regulars';
import { targetDef, type TargetArt, type TargetDef } from './targets.data';

export const leaderKey = (placeId: string): string => `carn_leader_${placeId}`;
/** The pencil-sketch picture of a bandleader: the dormant look of a singer. */
export const leaderSketchKey = (placeId: string): string => `carn_leader_sad_${placeId}`;

/** The texture key of a target's idle picture. */
export function targetKey(art: TargetArt): string {
  if (art.type === 'visitor') return SPRITE_KEYS.visitor(art.id);
  if (art.type === 'baked') return art.key;
  return art.type === 'regular' ? regularKey(art.id) : leaderKey(art.id);
}

/** Queues one target's pictures (idle, hurt, flung, the sketch of a singer). */
function queueTargetArt(scene: Phaser.Scene, d: TargetDef): void {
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

/** Queues what the first seconds of the world show: the scene is built as soon as these are in. */
export function queueCarnivalFirstArt(scene: Phaser.Scene, placeId: string, gun: GunDef): void {
  const rig = rigArtFor(gun.id, rigKindFor(gun.rarity), true);
  queuePicture(scene, rig.key, rig.path);
  // A launcher's painted projectile is in the pouch from the first pull (its drawn and released frames come with the rig).
  const ammo = newArtAmmo(gun.id);
  if (ammo) queuePicture(scene, ammo.key, ammo.path);
  // Only a test build can pick the stick scheme, whose FIRE button wears this (controls/variant.ts).
  if (TEST_LINKS_ENABLED) queuePicture(scene, FIRE_PICTURE.key, FIRE_PICTURE.path);
  preloadWorldBackground(scene, placeId);
  queueCoinArt(scene);
  queueBossArt(scene, placeId);
  queuePlaceCastArt(scene, placeId);
  // The cage's two layers; its padlock is the premium one (goal/padlockPictures.ts).
  for (const p of CAGE_PICTURES.slice(0, 2)) queuePicture(scene, p.key, p.path);
  queuePadlockStart(scene);
  queuePicture(scene, leaderKey(placeId), `sprites/bandleaders/${placeId}.webp`);
  queueGunArt(scene, [artIdOf(gun.id)]);
  const first = themeFor(placeId, 1, 0);
  for (const id of new Set([first.icon, ...first.pool, ...(first.lead ? [first.lead] : [])]))
    queueTargetArt(scene, targetDef(id));
}

/** Queues every picture on the scene's loader (what is already in or on its way is skipped). */
export function queueCarnivalArt(scene: Phaser.Scene, placeId: string, gun: GunDef): void {
  queueCarnivalFirstArt(scene, placeId, gun);
  queueSeamArt(scene);
  queueSetPieceArt(scene, placeId);
  queueStandIns(scene);
  queuePadlockBreak(scene);
  // The cage's old padlock picture (the stand-in if the premium one failed, and the villain-got-away card's).
  for (const p of CAGE_PICTURES.slice(2)) queuePicture(scene, p.key, p.path);
  // The granny's back: the tiny Granny at a giant launcher's controls (rig/TinyGranny.ts) waits for it.
  queueGrannyPoses(scene, saveManager.load().selectedGrannyId, ['back']);
  const art = targetDef('boss_bloomers').art;
  if (art.type === 'visitor')
    queuePicture(scene, SPRITE_KEYS.visitor(art.id), SPRITE_KEYS.visitorPath(art.id));
  for (const d of artDefs(placeId)) queueTargetArt(scene, d);
  queueGangArt(scene, placeId);
  for (const c of swoopCast(placeId, placeIndexOf(placeId))) {
    queuePicture(scene, leaderKey(c.id), `sprites/bandleaders/${c.id}.webp`);
    queuePicture(scene, leaderSketchKey(c.id), `sprites/bandleaders/${c.id}_sad.webp`);
  }
}

/** The kill switch: false fetches the rest as soon as the world is built, as before (`?restlate=0` where test links work). */
export const REST_AFTER_LOADING_SCREEN = true;
/** The longest the rest waits for the loading screen to go, ms. */
const REST_WAIT_CAP_MS = 4000;

/**
 * Once the world is built: the rest of its pictures are fetched behind the play. They wait for the
 * loading screen to go (WP4): until then the 3D's last files (the cover, the late chunk) are on the
 * critical path, and a megabyte of pictures nobody has asked for yet must not share the line with them.
 */
export function loadRestBehind(
  scene: Phaser.Scene,
  placeId: string,
  gun: GunDef | undefined,
): void {
  const go = (): void => {
    // The scene may have gone (a turned phone restarts it) while the loading screen was up.
    if (!scene.sys.isActive() && !scene.sys.isPaused()) return;
    if (gun) queueCarnivalArt(scene, placeId, gun);
    if (scene.load.list.size > 0 && !scene.load.isLoading()) scene.load.start();
  };
  if (!featureOn('restlate', REST_AFTER_LOADING_SCREEN)) go();
  else whenLoadingScreenGone(go, REST_WAIT_CAP_MS);
}
