/**
 * The Concert's loading: what its scene fetches before the first frame, kept off the scene file. The
 * page's own loading screen (index.html) stays up through this and is the bar, so there is never a
 * blank cream page between it and the place; it is taken away at the first frame (`concertReady`).
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { iconsForWorld } from '../../systems/leanBoot';
import {
  hideLoadingScreen,
  loadingScreenUp,
  setLoadingProgress,
} from '../../systems/loadingScreen';
import type { GunDef } from '../../entities/gun/gun.types';
import { queueGrannyPoses } from '../../entities/granny/grannyArtLoader';
import { queueGunArt } from '../../entities/gun/gunArtLoader';
import { preloadWorldBackground } from '../../entities/world/worldBackgrounds';
import { saveManager } from '../../systems/SaveManager';
import { COLOUR } from '../../utils/colour';
import { queueShowPictures } from '../show/showPictures';
import { queueHelperFace } from './helperFace';
import { isComplete } from './concertState';
import { queueUiArt } from './uiArt';
import { showLoadingBar } from '../map/mapLoading';

/** Queues the painted instruments `worldId`'s band sits down with that are not loaded yet. */
export function queueSeatIcons(scene: Phaser.Scene, worldId: string): void {
  for (const icon of iconsForWorld(worldId)) {
    const key = SPRITE_KEYS.instrumentIcon(icon);
    if (!scene.textures.exists(key)) scene.load.image(key, SPRITE_KEYS.instrumentIconPath(icon));
  }
}

/**
 * Shows progress while the scene's own queue loads: on the page's loading screen when it is still up,
 * else the painted one. Returns what takes the painted one away (the scene may start before the last
 * picture lands, and must not play under a loading painting).
 */
export function showConcertLoading(scene: Phaser.Scene): () => void {
  if (scene.load.list.size === 0) return () => undefined;
  if (loadingScreenUp()) {
    scene.load.on(Phaser.Loader.Events.PROGRESS, (v: number) => setLoadingProgress(v));
    return () => undefined;
  }
  scene.cameras.main.setBackgroundColor(COLOUR.cloud);
  return showLoadingBar(scene);
}

let builds = 0;

/** How many Concerts have been built in this page (the hand-over waits for the next one to be built, not only created). */
export function concertBuilds(): number {
  return builds;
}

/** The first frame is ready: the page's loading screen fades away (a no-op when it is already gone). */
export function concertReady(): void {
  builds += 1;
  hideLoadingScreen();
}

/** Queues everything the place's first frame would like (all of it has a baked stand-in): the blaster, Granny, the place's pictures, the UI art and the band's instruments. */
export function queueConcertArt(
  scene: Phaser.Scene,
  worldId: string,
  gun: GunDef,
  grannyId: string,
): void {
  const save = saveManager.load();
  const complete = isComplete(save, worldId);
  queueGunArt(scene, [gun.id]);
  queueGrannyPoses(scene, grannyId);
  queueShowPictures(scene, worldId, complete, complete, gun.id, gun.rarity);
  preloadWorldBackground(scene, worldId);
  queueUiArt(scene);
  queueHelperFace(scene, save);
  queueSeatIcons(scene, worldId);
}
