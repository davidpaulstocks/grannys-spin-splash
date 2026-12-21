/** The soft blots the colour layer erases the pencil with: baked once, a few outlines, a solid core and a feathered edge. */

import type Phaser from 'phaser';

import { bakeGraphics, textureIsLive } from '../../../utils/bake';
import {
  WASH_BLOB_CORE,
  WASH_BLOB_HALF_PX,
  WASH_BLOB_KEY,
  WASH_BLOB_POINTS,
  WASH_BLOB_RINGS,
  WASH_BLOB_VARIANTS,
  WASH_BLOB_WOBBLE,
} from './wash.data';
import { outlineRadius } from './washRules';

/** Texture key of blot `variant`. */
export function blobKey(variant: number): string {
  return `${WASH_BLOB_KEY}${variant % WASH_BLOB_VARIANTS}`;
}

/** Bakes every blot that is not already live (a body of radius `WASH_BLOB_HALF_PX`, a little wobbly). */
export function bakeBlobs(scene: Phaser.Scene): void {
  for (let v = 0; v < WASH_BLOB_VARIANTS; v++) {
    bakeGraphics(scene, blobKey(v), WASH_BLOB_HALF_PX, (g) => {
      const ring = (share: number, alpha: number): void => {
        g.fillStyle(0xffffff, alpha);
        g.beginPath();
        for (let i = 0; i < WASH_BLOB_POINTS; i++) {
          const a = (i / WASH_BLOB_POINTS) * Math.PI * 2;
          const r =
            WASH_BLOB_HALF_PX *
            share *
            outlineRadius(i, WASH_BLOB_POINTS, v, WASH_BLOB_WOBBLE) *
            (1 - 2 * WASH_BLOB_WOBBLE);
          if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        g.closePath();
        g.fillPath();
      };
      // Feathered edge: stacked rings from the rim in; the core is erased fully.
      const alpha = 1 - Math.pow(1 - 0.9, 1 / WASH_BLOB_RINGS);
      for (let i = 0; i < WASH_BLOB_RINGS; i++) {
        const t = i / (WASH_BLOB_RINGS - 1);
        ring(1 - t * (1 - WASH_BLOB_CORE), alpha);
      }
      ring(WASH_BLOB_CORE, 1);
    });
  }
}

/** True when every blot texture is live. */
export function blobsReady(scene: Phaser.Scene): boolean {
  for (let v = 0; v < WASH_BLOB_VARIANTS; v++) if (!textureIsLive(scene, blobKey(v))) return false;
  return true;
}

/** Takes the baked blots off the scene. */
export function removeBlobs(scene: Phaser.Scene): void {
  for (let v = 0; v < WASH_BLOB_VARIANTS; v++) {
    if (scene.textures.exists(blobKey(v))) scene.textures.remove(blobKey(v));
  }
}
