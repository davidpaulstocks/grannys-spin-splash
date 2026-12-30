/** The one baked light every glow sprite shares: white at the middle, falling to nothing at the edge. */

import type Phaser from 'phaser';

import { GLOW } from './glow.data';

/** Bakes it into the scene's textures once; the key. */
export function bakeGlow(scene: Phaser.Scene): string {
  if (scene.textures.exists(GLOW.key)) return GLOW.key;
  const n = GLOW.texPx;
  const t = scene.textures.createCanvas(GLOW.key, n, n);
  if (!t) return GLOW.key;
  const img = t.context.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const d = Math.min(1, Math.hypot((x + 0.5) / n - 0.5, (y + 0.5) / n - 0.5) * 2);
      const a = Math.pow(1 - d, GLOW.falloff);
      const at = (y * n + x) * 4;
      img.data[at] = img.data[at + 1] = img.data[at + 2] = 255;
      img.data[at + 3] = Math.round(255 * a);
    }
  t.context.putImageData(img, 0, 0);
  t.refresh();
  return GLOW.key;
}
