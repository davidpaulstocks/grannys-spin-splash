/** A target def's picture as a small icon: its texture key (the blades if the art did not load) and the scale that fits it in a box. */

import type Phaser from 'phaser';

import { ART } from '../carnivalArt';
import { targetKey } from '../carnivalLoad';
import { targetDef } from '../targets.data';

/** The texture of def `id`'s idle picture, or the stand-in when it is not loaded. */
export function pictureOf(scene: Phaser.Scene, id: string): string {
  const key = targetKey(targetDef(id).art);
  return scene.textures.exists(key) ? key : ART.blades;
}

/** Sets `img` to def `id`'s picture, longest side `size` px. */
export function setPicture(
  scene: Phaser.Scene,
  img: Phaser.GameObjects.Image,
  id: string,
  size: number,
): void {
  const key = pictureOf(scene, id);
  img.setTexture(key);
  const f = scene.textures.getFrame(key);
  const longest = Math.max(1, f ? Math.max(f.width, f.height) : size);
  img.setScale(size / longest);
}
