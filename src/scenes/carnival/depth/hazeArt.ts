/** The air over the backdrop, in the backdrop's own colours: a thin wash that is strongest far off, and darker corners. One small picture a world. */

import type Phaser from 'phaser';

import { HAZE, LAYERS } from './depth.data';

const KEY = 'depth_haze';
type Rgb = [number, number, number];

/** The average colour of the picture between two heights (shares), read off a tiny copy of it. */
function averages(src: CanvasImageSource): { air: Rgb; deep: Rgb } | null {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 16;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) return null;
  x.drawImage(src, 0, 0, 8, 16);
  const d = x.getImageData(0, 0, 8, 16).data;
  const mean = (from: number, to: number): Rgb => {
    const s: Rgb = [0, 0, 0];
    for (let i = from * 8; i < to * 8; i++)
      for (const k of [0, 1, 2] as const) s[k] += (d[i * 4 + k] ?? 0) / ((to - from) * 8);
    return s;
  };
  return { air: mean(0, 6), deep: mean(0, 16) };
}

/** Bakes the haze of the picture on `backdrop`; null when it cannot be read. */
export function bakeHaze(scene: Phaser.Scene, backdrop: Phaser.GameObjects.Image): string | null {
  const src = backdrop.frame.source.image as unknown;
  if (!(src instanceof HTMLImageElement || src instanceof HTMLCanvasElement)) return null;
  const found = averages(src);
  if (!found) return null;
  const vivid = (c: Rgb): Rgb => {
    const grey = (c[0] + c[1] + c[2]) / 3;
    return c.map((v) => Math.max(0, Math.min(255, grey + (v - grey) * HAZE.vivid))) as Rgb;
  };
  const air = vivid(found.air).map((v) => v + (255 - v) * HAZE.wash) as Rgb;
  const deep = vivid(found.deep).map((v) => v * HAZE.cornerShade) as Rgb;
  if (scene.textures.exists(KEY)) scene.textures.remove(KEY);
  const t = scene.textures.createCanvas(KEY, HAZE.w, HAZE.h);
  if (!t) return null;
  const { w, h } = HAZE;
  const foot = LAYERS.floorAt[backdrop.frame.height > backdrop.frame.width ? 'tall' : 'wide'];
  const img = t.context.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const v = (y + 0.5) / h;
      const a =
        v < foot
          ? HAZE.top + (HAZE.mid - HAZE.top) * (v / foot)
          : HAZE.mid + (HAZE.bottom - HAZE.mid) * ((v - foot) / (1 - foot));
      const out = Math.hypot((x + 0.5) / w - 0.5, v - 0.5) / Math.SQRT1_2;
      const k = Math.max(0, (out - HAZE.cornerFrom) / (1 - HAZE.cornerFrom));
      const c = HAZE.corner * k * k * (3 - 2 * k);
      // The corners lie over the air.
      const alpha = c + a * (1 - c);
      const at = (y * w + x) * 4;
      for (const i of [0, 1, 2] as const)
        img.data[at + i] = alpha > 0 ? (deep[i] * c + air[i] * a * (1 - c)) / alpha : 0;
      img.data[at + 3] = alpha * 255;
    }
  t.context.putImageData(img, 0, 0);
  t.refresh();
  return KEY;
}
