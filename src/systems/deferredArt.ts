/**
 * The menus' art, fetched in the background once a Concert launch is playing: every world's small
 * picture, every granny's portrait and every painted instrument (the next places' bands). It waits
 * a few seconds so the first place's own downloads and the first purchase are never slowed by it.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { GRANNY_DEFS } from '../entities/granny/granny.data';
import { queueGrannyPoses } from '../entities/granny/grannyArtLoader';
import { WORLD_DEFS } from '../entities/world/world.data';
import { preloadWorldThumb } from '../entities/world/worldBackgrounds';
import { iconsStillToLoad } from './leanBoot';

/** How long after play begins the background fetch starts, ms. */
export const DEFERRED_ART_DELAY_MS = 6000;

/** Queues everything a lean boot left out, on `scene`'s loader, and starts it. */
export function loadDeferredArt(scene: Phaser.Scene): void {
  for (const w of WORLD_DEFS) preloadWorldThumb(scene, w.id);
  for (const g of GRANNY_DEFS) queueGrannyPoses(scene, g.id, ['front']);
  for (const icon of iconsStillToLoad((i) => scene.textures.exists(SPRITE_KEYS.instrumentIcon(i))))
    scene.load.image(SPRITE_KEYS.instrumentIcon(icon), SPRITE_KEYS.instrumentIconPath(icon));
  if (!scene.load.isLoading()) scene.load.start();
}

/** After the delay, runs the background fetch on the first of `keys` that is running (the Concert, the bus). */
export function scheduleDeferredArt(game: Phaser.Game, keys: readonly string[]): void {
  window.setTimeout(() => {
    for (const key of keys) {
      const scene = game.scene.getScene(key);
      if (scene && game.scene.isActive(key)) {
        loadDeferredArt(scene);
        return;
      }
    }
    // Nothing running right now (a pause, a ride): try once more shortly.
    window.setTimeout(() => scheduleDeferredArt(game, keys), DEFERRED_ART_DELAY_MS);
  }, DEFERRED_ART_DELAY_MS);
}
