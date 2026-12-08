/**
 * Makes a dry copy of a painting: a canvas texture holding the picture drawn at a given size and
 * turned into a pale pencil sketch (`sketch.ts`). Shared by the Show's backdrop and the map's
 * slices, so both fade a painting the same way.
 */

import type Phaser from 'phaser';

import { SHOW_LOOK, toSketch, type SketchLook } from './sketch';

/** A loaded picture's source image: anything canvas can draw, with its own size. */
export type PictureSource = CanvasImageSource & { width: number; height: number };

/** How the picture is fitted to the canvas: all of it, cropped to the shape (`cover`), or stretched to it. */
export type SketchFit = 'cover' | 'stretch';

/**
 * Adds (or replaces) canvas texture `key`, `width` x `height` px, holding `source` as a sketch.
 * Returns false, adding nothing, where there is no canvas to draw on.
 */
export function addSketchTexture(
  scene: Phaser.Scene,
  key: string,
  source: PictureSource,
  width: number,
  height: number,
  fit: SketchFit,
  look: SketchLook = SHOW_LOOK,
): boolean {
  if (typeof document === 'undefined' || !source.width || !source.height) return false;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  if (fit === 'cover') {
    const cover = Math.max(width / source.width, height / source.height);
    const drawnW = source.width * cover;
    const drawnH = source.height * cover;
    ctx.drawImage(source, (width - drawnW) / 2, (height - drawnH) / 2, drawnW, drawnH);
  } else {
    ctx.drawImage(source, 0, 0, width, height);
  }
  const pixels = ctx.getImageData(0, 0, width, height);
  toSketch(pixels.data, look);
  ctx.putImageData(pixels, 0, 0);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, canvas);
  return true;
}
