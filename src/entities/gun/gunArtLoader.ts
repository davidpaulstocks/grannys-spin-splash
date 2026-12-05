/**
 * Loads gun pictures when they are needed, not all eighty at start-up (2026-12-04): eighty small
 * pictures are about 1.7 MB, which would not fit in the first download with everything else.
 * Start-up loads the guns the player owns and the next few to save for; the Shop's rack and
 * selector fetch a gun the first time they show it, and a purchase fetches the next few again.
 * A place that draws a gun checks the texture exists, so a picture that is late is simply absent
 * for a moment, never an error.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { GUN_DEFS } from './gun.data';

export { GUNS_AHEAD_AT_START, startupGunIds } from './gunArtPlan';

/** Queues the picture and nozzle point of each gun in `ids` that is not loaded yet; returns how many. For a scene's preload. */
export function queueGunArt(scene: Phaser.Scene, ids: readonly string[]): number {
  let queued = 0;
  for (const id of ids) {
    if (scene.textures.exists(SPRITE_KEYS.gun(id))) continue;
    if (!GUN_DEFS.some((gun) => gun.id === id)) continue;
    scene.load.image(SPRITE_KEYS.gun(id), SPRITE_KEYS.gunPath(id));
    scene.load.json(SPRITE_KEYS.gunAnchorKey(id), SPRITE_KEYS.gunAnchorPath(id));
    queued++;
  }
  return queued;
}

/**
 * Fetches the pictures of `ids` that are missing, from a scene that is already running. `onArrived`
 * runs once they are in, and only if something had to be fetched and the scene is still up, so a
 * caller can redraw from it without looping.
 */
export function fetchGunArt(
  scene: Phaser.Scene,
  ids: readonly string[],
  onArrived?: () => void,
): void {
  if (queueGunArt(scene, ids) === 0) return;
  if (onArrived) {
    scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
      if (scene.sys.isActive()) onArrived();
    });
  }
  scene.load.start();
}
