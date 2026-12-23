/**
 * The balloon held in the sling's pouch is the bomb that will fly: the same baked picture. The sling
 * (controls/SlingBand.ts) lays its pouch picture out for the plain round bomb; `dressPouch` then swaps
 * in the blaster's own and rescales it to the same size.
 */

import type Phaser from 'phaser';

import { textureIsLive } from '../../../utils/bake';
import { BOMB_R } from '../water/waterTextures';

/** The picture the pouch wears and the body radius it was baked at, px. */
let art: { key: string; r: number } | null = null;

/** Sets the pouch's picture (the equipped blaster's biggest body). */
export function setPouchArt(key: string, r: number): void {
  art = { key, r };
}

/** Call after the pouch picture has been placed, turned and scaled for the plain bomb: it becomes the blaster's own bomb. */
export function dressPouch(img: Phaser.GameObjects.Image): void {
  if (!art || !textureIsLive(img.scene, art.key)) return;
  if (img.texture.key !== art.key) img.setTexture(art.key);
  const k = BOMB_R / art.r;
  img.clearTint().setScale(img.scaleX * k, img.scaleY * k);
}
