/** A world's small picture, cropped to fill a box exactly (a cover fit), for prizes and paths. */

import type Phaser from 'phaser';

import { worldThumbKey } from '../entities/world/worldBackgrounds';

/** Adds the world's picture centred on (0, 0), filling `width` x `height`; null when it is not loaded. */
export function addWorldThumb(
  scene: Phaser.Scene,
  worldId: string,
  width: number,
  height: number,
): Phaser.GameObjects.Image | null {
  const key = worldThumbKey(scene, worldId);
  if (!key) return null;
  const picture = scene.add.image(0, 0, key);
  const scale = Math.max(width / picture.width, height / picture.height);
  picture.setScale(scale);
  picture.setCrop(
    (picture.width - width / scale) / 2,
    (picture.height - height / scale) / 2,
    width / scale,
    height / scale,
  );
  return picture;
}
