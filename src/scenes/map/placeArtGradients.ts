/**
 * The soft gradients the map bakes into canvas textures: the fade under the controls, the strips that
 * melt the map's ends into the page. White ones are tinted where they are used.
 */

import type Phaser from 'phaser';

export const FADE_KEY = 'map-fade';
const FADE_PIXELS = 256;
const FADE_ALPHA = 0.94;
/** The gradient strips at the map's ends: white, opaque at one edge and clear at the other, tinted when used. */
export const EDGE_ALONG_KEY = 'map-edge-x';
export const EDGE_DOWN_KEY = 'map-edge-y';
const EDGE_PIXELS = 128;

/** Bakes every gradient texture. */
export function ensureGradients(scene: Phaser.Scene): void {
  gradientTexture(scene, FADE_KEY, 2, FADE_PIXELS, false, 'rgba(245, 242, 232, 0)', FADE_ALPHA);
  // White strips, tinted to Cloud or the sky where they are used: opaque at their start, clear at their end.
  gradientTexture(scene, EDGE_ALONG_KEY, EDGE_PIXELS, 2, true, 'rgba(255, 255, 255, 1)', 0);
  gradientTexture(scene, EDGE_DOWN_KEY, 2, EDGE_PIXELS, false, 'rgba(255, 255, 255, 1)', 0);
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

/** The keys of every texture `ensureGradients` makes, so they can be taken off again. */
export const GRADIENT_KEYS: readonly string[] = [FADE_KEY, EDGE_ALONG_KEY, EDGE_DOWN_KEY];
