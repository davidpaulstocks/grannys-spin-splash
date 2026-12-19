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
import { COLOUR } from '../../utils/colour';
import { showLoadingBar } from '../map/mapLoading';

/** Queues the painted instruments `worldId`'s band sits down with that are not loaded yet. */
export function queueSeatIcons(scene: Phaser.Scene, worldId: string): void {
  for (const icon of iconsForWorld(worldId)) {
    const key = SPRITE_KEYS.instrumentIcon(icon);
    if (!scene.textures.exists(key)) scene.load.image(key, SPRITE_KEYS.instrumentIconPath(icon));
  }
}

/** Shows progress while the scene's own queue loads: on the page's loading screen when it is still up, else the painted one. */
export function showConcertLoading(scene: Phaser.Scene): void {
  if (scene.load.list.size === 0) return;
  if (loadingScreenUp()) {
    scene.load.on(Phaser.Loader.Events.PROGRESS, (v: number) => setLoadingProgress(v));
    return;
  }
  scene.cameras.main.setBackgroundColor(COLOUR.cloud);
  showLoadingBar(scene);
}

/** The first frame is ready: the page's loading screen fades away (a no-op when it is already gone). */
export function concertReady(): void {
  hideLoadingScreen();
}
