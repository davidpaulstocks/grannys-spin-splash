/**
 * Small helpers for pictures that are fetched by the scene that needs them and never at start-up
 * (the bandleaders, the Dry-lings and the map objects). Always check before loading: two scenes
 * loading the same key throw "Texture key already in use".
 */

import type Phaser from 'phaser';

/** Whether a picture's texture is in the cache. */
export function pictureReady(scene: Phaser.Scene, key: string): boolean {
  return scene.textures.exists(key);
}

/** Queues a picture on the scene's loader (call from `preload`) unless it is already there. */
export function queuePicture(scene: Phaser.Scene, key: string, path: string): void {
  if (!scene.textures.exists(key)) scene.load.image(key, path);
}

/**
 * Loads pictures now (outside `preload`) and calls `then` when they are all in. Pictures that are
 * already loaded are skipped; nothing is fetched when none are missing.
 */
export function loadPictures(
  scene: Phaser.Scene,
  pictures: readonly { readonly key: string; readonly path: string }[],
  then: () => void,
): void {
  const missing = pictures.filter((p) => !scene.textures.exists(p.key));
  if (missing.length === 0) {
    then();
    return;
  }
  for (const p of missing) scene.load.image(p.key, p.path);
  scene.load.once('complete', then);
  scene.load.start();
}

/** The width a picture takes at `height`, keeping its shape. */
export function widthAtHeight(scene: Phaser.Scene, key: string, height: number): number {
  const frame = scene.textures.get(key).getSourceImage();
  return frame.height > 0 ? (frame.width / frame.height) * height : height;
}
