/**
 * The soft gradients the map bakes into canvas textures: the fade under the controls, the strips that
 * melt the map's ends into the page, the band of mist at the line Granny may not pass, and the puff
 * of mist over a locked place. White ones are tinted where they are used.
 */

import type Phaser from 'phaser';

import { MIST_BAND_PX, MIST_DEEP_ALPHA, MIST_THIN_ALPHA, MIST_THIN_AFTER_PX } from './mistRules';

/** The mist over a place that is still locked: a soft round puff of Cloud. */
export const FOG_KEY = 'map-fog';
export const FOG_SIZE = 280;
const FOG_PIXELS = 128;
export const FADE_KEY = 'map-fade';
const FADE_PIXELS = 256;
const FADE_ALPHA = 0.94;
/** The gradient strips at the map's ends: white, opaque at one edge and clear at the other, tinted when used. */
export const EDGE_ALONG_KEY = 'map-edge-x';
export const EDGE_DOWN_KEY = 'map-edge-y';
/** The mist band: clear at its start (the mist line), thin after a while, deep at its end: one strip, so no seam shows. */
export const MIST_ALONG_KEY = 'map-mist-x';
export const MIST_DOWN_KEY = 'map-mist-y';
/** One opaque white pixel block, tinted and stretched to hold the deep mist to the map's end. */
export const MIST_SOLID_KEY = 'map-mist-solid';
const EDGE_PIXELS = 128;

/** Bakes every gradient texture. */
export function ensureGradients(scene: Phaser.Scene): void {
  if (!scene.textures.exists(FOG_KEY) && typeof document !== 'undefined') {
    const texture = scene.textures.createCanvas(FOG_KEY, FOG_PIXELS, FOG_PIXELS);
    const ctx = texture?.getContext();
    if (texture && ctx) {
      const half = FOG_PIXELS / 2;
      const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
      gradient.addColorStop(0, 'rgba(245, 242, 232, 1)');
      gradient.addColorStop(0.55, 'rgba(245, 242, 232, 0.85)');
      gradient.addColorStop(1, 'rgba(245, 242, 232, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, FOG_PIXELS, FOG_PIXELS);
      texture.refresh();
    }
  }
  gradientTexture(scene, FADE_KEY, 2, FADE_PIXELS, false, 'rgba(245, 242, 232, 0)', FADE_ALPHA);
  // White strips, tinted to Cloud or the sky where they are used: opaque at their start, clear at their end.
  gradientTexture(scene, EDGE_ALONG_KEY, EDGE_PIXELS, 2, true, 'rgba(255, 255, 255, 1)', 0);
  gradientTexture(scene, EDGE_DOWN_KEY, 2, EDGE_PIXELS, false, 'rgba(255, 255, 255, 1)', 0);
  mistTexture(scene, MIST_ALONG_KEY, EDGE_PIXELS * 2, 2, true);
  mistTexture(scene, MIST_DOWN_KEY, 2, EDGE_PIXELS * 2, false);
  gradientTexture(scene, MIST_SOLID_KEY, 2, 2, true, 'rgba(255, 255, 255, 1)', 1);
}

/**
 * A canvas texture holding a linear gradient: from `from` to white-or-Cloud at `endAlpha` the other
 * way. For the fade (clear to Cloud) `from` is the clear end; for the edge strips (opaque white
 * to clear) `endAlpha` is 0 and `along` says which way the gradient runs.
 */
function gradientTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  along: boolean,
  from: string,
  endAlpha: number,
): void {
  if (scene.textures.exists(key) || typeof document === 'undefined') return;
  const texture = scene.textures.createCanvas(key, width, height);
  const ctx = texture?.getContext();
  if (!texture || !ctx) return;
  const gradient = ctx.createLinearGradient(0, 0, along ? width : 0, along ? 0 : height);
  gradient.addColorStop(0, from);
  gradient.addColorStop(1, from.replace(/[\d.]+\)$/, `${endAlpha})`));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  texture.refresh();
}

/** A canvas texture of the mist band: white, clear at its start, thin and then deep (`mistRules.ts`). */
function mistTexture(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  along: boolean,
): void {
  if (scene.textures.exists(key) || typeof document === 'undefined') return;
  const texture = scene.textures.createCanvas(key, width, height);
  const ctx = texture?.getContext();
  if (!texture || !ctx) return;
  const gradient = ctx.createLinearGradient(0, 0, along ? width : 0, along ? 0 : height);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
  gradient.addColorStop(
    MIST_THIN_AFTER_PX / MIST_BAND_PX,
    `rgba(255, 255, 255, ${MIST_THIN_ALPHA})`,
  );
  gradient.addColorStop(1, `rgba(255, 255, 255, ${MIST_DEEP_ALPHA})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  texture.refresh();
}

/** The keys of every texture `ensureGradients` makes, so they can be taken off again. */
export const GRADIENT_KEYS: readonly string[] = [
  FOG_KEY,
  FADE_KEY,
  EDGE_ALONG_KEY,
  EDGE_DOWN_KEY,
  MIST_ALONG_KEY,
  MIST_DOWN_KEY,
  MIST_SOLID_KEY,
];
