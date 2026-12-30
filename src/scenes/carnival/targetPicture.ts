/** The picture a target wears: how big it is drawn, and the swap when a hit changes it. */

import type Phaser from 'phaser';

import type { CarnivalTarget } from './CarnivalTarget';

/** The scale that draws `key`'s longest side at `size` px. */
export function fitScale(scene: Phaser.Scene, key: string, size: number): number {
  const frame = scene.textures.getFrame(key);
  return size / Math.max(1, Math.max(frame.width, frame.height));
}

/** Puts `key` on `t` (nothing when it wears it, or the picture is not in). */
export function swapPicture(t: CarnivalTarget, key: string): void {
  if (key === t.picture || !t.scene.textures.exists(key)) return;
  t.picture = key;
  t.image.setTexture(key);
  t.baseScale = fitScale(t.scene, key, t.size);
}

/** Counts a hit toward `t`'s transform (dormant, activated, showpiece) and swaps the picture if it changed. */
export function noteHit(t: CarnivalTarget): void {
  t.hits++;
  const key = t.tf?.hit(t.hits, (k) => t.scene.textures.exists(k));
  if (key) swapPicture(t, key);
}
