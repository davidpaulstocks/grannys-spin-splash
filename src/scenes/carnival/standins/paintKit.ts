/**
 * A small kit for painting a picture once into a canvas texture: washes (gradients), a thin Ink line that
 * wanders, and paper grain. A painted texture is the size `bakeGraphicsRect` would have made, so a picture
 * of it measures the same; no canvas `filter` is used (Safari has none).
 */

import type Phaser from 'phaser';

import { RENDER_SCALE } from '../../../config';
import { textureIsLive } from '../../../utils/bake';

export type Ctx = CanvasRenderingContext2D;
export type Pt = readonly [number, number];

/** The warm indigo of the painted creatures' lines. */
export const LINE = 'rgba(31,33,56,0.88)';

/** A tiny seeded sequence, so a picture is the same every run. */
export function seeded(seed: number): () => number {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Paper grain: each painted pixel a little lighter or darker (`much` of 255), alike across a few px and speckled within. */
function grain(c: Ctx, w: number, h: number, much: number, seed: number): void {
  const img = c.getImageData(0, 0, w, h);
  const rnd = seeded(seed);
  const cell = 5;
  const cols = Math.ceil(w / cell) + 1;
  const tooth = Array.from({ length: cols * (Math.ceil(h / cell) + 1) }, () => rnd() - 0.5);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (img.data[i + 3] === 0) continue;
      const wash = tooth[Math.floor(y / cell) * cols + Math.floor(x / cell)] ?? 0;
      const d = (wash * 0.6 + (rnd() - 0.5) * 0.8) * much;
      for (let k = 0; k < 3; k++) img.data[i + k] = (img.data[i + k] ?? 0) + d;
    }
  c.putImageData(img, 0, 0);
}

/** Paints `draw` about (0, 0) into texture `key`, `halfW` by `halfH` logical px each way (once). */
export function paintTexture(
  scene: Phaser.Scene,
  key: string,
  halfW: number,
  halfH: number,
  draw: (c: Ctx) => void,
  grainMuch = 10,
): void {
  if (textureIsLive(scene, key)) return;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const w = Math.ceil(halfW * 2 * RENDER_SCALE);
  const h = Math.ceil(halfH * 2 * RENDER_SCALE);
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const c = tex.getContext();
  c.save();
  c.translate(w / 2, h / 2);
  c.scale(RENDER_SCALE, RENDER_SCALE);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  draw(c);
  c.restore();
  if (grainMuch > 0) grain(c, w, h, grainMuch, key.length * 7 + w);
  tex.refresh();
}

/** A closed curve that runs smoothly by `pts`. */
export function blobPath(c: Ctx, pts: readonly Pt[]): void {
  const n = pts.length;
  const mid = (i: number): Pt => {
    const a = pts[i % n] ?? [0, 0];
    const b = pts[(i + 1) % n] ?? [0, 0];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  c.beginPath();
  c.moveTo(...mid(n - 1));
  pts.forEach((p, i) => c.quadraticCurveTo(p[0], p[1], ...mid(i)));
  c.closePath();
}

/** A round wash: lit from the upper left, `stops` from the light to the shade. */
export function wash(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  stops: readonly (readonly [number, string])[],
): CanvasGradient {
  const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.05, x, y, r * 1.08);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}

/** Water in greys (a tint gives it its colour): bright toward the light, deep at the far rim, a glow of light come through. */
export const WATER: readonly (readonly [number, string])[] = [
  [0, '#ffffff'],
  [0.35, '#f1f7fc'],
  [0.68, '#cfe0ee'],
  [0.9, '#9db8d0'],
  [1, '#b9cfe0'],
];

/** One bead of water at (x, y): a thin line, the wash, a highlight. */
export function bead(c: Ctx, x: number, y: number, r: number, line = 1.6): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = LINE;
  c.lineWidth = line * 2;
  c.stroke();
  c.fillStyle = wash(c, x, y, r, WATER);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.95)';
  c.beginPath();
  c.ellipse(x - r * 0.36, y - r * 0.42, r * 0.27, r * 0.17, -0.7, 0, Math.PI * 2);
  c.fill();
}
