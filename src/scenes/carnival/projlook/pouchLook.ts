/**
 * The balloon held in the sling's pouch is the bomb that will fly: the same baked picture, or the
 * launcher's painted projectile once its picture is in (projlook/paintedAmmo.ts). The sling
 * (controls/SlingBand.ts) lays its pouch picture out for the plain round bomb; `dressPouch` then swaps
 * in the blaster's own and rescales it to the same size.
 */

import type Phaser from 'phaser';

import { textureIsLive } from '../../../utils/bake';
import { paintedWobble } from '../launchers/art/newArtRules';
import { BOMB_R } from '../water/waterTextures';

/** A picture the pouch can wear and the body radius it stands for, px. */
export interface PouchArt {
  readonly key: string;
  readonly r: number;
}

/** The pouch's baked picture, and the painted projectile when the launcher has one (asked each frame: it may arrive late). */
let art: PouchArt | null = null;
let painted: (() => PouchArt | null) | null = null;

/** Sets the pouch's picture (the equipped blaster's biggest body) and, if it has one, where its painted projectile comes from. */
export function setPouchArt(key: string, r: number, paintedNow?: () => PouchArt | null): void {
  art = { key, r };
  painted = paintedNow ?? null;
}

/** What the pouch's bomb is drawn with now (a charged salvo throws the same), or null before any blaster is dressed. */
export function pouchDress(scene: Phaser.Scene): PouchArt | null {
  const p = painted?.() ?? null;
  const use = p && textureIsLive(scene, p.key) ? p : art;
  return use && textureIsLive(scene, use.key) ? use : null;
}

/** Call after the pouch picture has been placed, turned and scaled for the plain bomb: it becomes the blaster's own bomb. */
export function dressPouch(img: Phaser.GameObjects.Image): void {
  const p = painted?.() ?? null;
  const use = p && textureIsLive(img.scene, p.key) ? p : art;
  if (!use || !textureIsLive(img.scene, use.key)) return;
  if (img.texture.key !== use.key) img.setTexture(use.key);
  const k = BOMB_R / use.r;
  // A painted thing (a snowball, a rocket) keeps only a little of the water bag's stretch along the pull.
  const m = use === art ? 0 : Math.sqrt(Math.abs(img.scaleX * img.scaleY));
  const sx = m > 0 ? m * paintedWobble(img.scaleX / m, 1) : img.scaleX;
  const sy = m > 0 ? m * paintedWobble(img.scaleY / m, 1) : img.scaleY;
  img.clearTint().setScale(sx * k, sy * k);
}

/** A shot seated in a cup: shrinks the pouch picture so its longest side spans at most `max` px (undefined: as it is). */
export function capPouch(img: Phaser.GameObjects.Image, max: number | undefined): void {
  if (max === undefined || !(max > 0)) return;
  const long = Math.max(Math.abs(img.displayWidth), Math.abs(img.displayHeight));
  if (long > max) img.setScale((img.scaleX * max) / long, (img.scaleY * max) / long);
}
