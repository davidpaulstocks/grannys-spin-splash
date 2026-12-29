/** The lawn's tile, baked at load: mown stripes with a wobble, two grasses mixed, blade streaks, clover, damp spots and daisies. It repeats, so every feature wraps. */

import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
} from 'three';

import { dice } from '../../diorama/stageMotion';
import { SEED } from './ground.data';
import { hash2, tileFbm } from './noise';
import { makeCanvas } from './lookAtlas';
import { css, soft, type Col } from './paintKit';

export const LAWN_PX = 512;
const LIGHT: Col = [0.5, 0.67, 0.35];
const DARK: Col = [0.37, 0.54, 0.33];
const YELLOW: Col = [0.57, 0.66, 0.35];
const BLUE: Col = [0.33, 0.54, 0.39];

const mix = (a: Col, b: Col, t: number): Col => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Draws `fn` at (x, y) and again a tile over wherever it would run past an edge. */
function wrapped(x: number, y: number, reach: number, fn: (x: number, y: number) => void): void {
  for (const ox of [-LAWN_PX, 0, LAWN_PX])
    for (const oy of [-LAWN_PX, 0, LAWN_PX]) {
      const px = x + ox;
      const py = y + oy;
      if (px > -reach && px < LAWN_PX + reach && py > -reach && py < LAWN_PX + reach) fn(px, py);
    }
}

export function paintLawn(): HTMLCanvasElement | null {
  const c = makeCanvas(LAWN_PX, LAWN_PX);
  const ctx = c?.getContext('2d');
  if (!c || !ctx) return null;
  const img = ctx.createImageData(LAWN_PX, LAWN_PX);
  // The slow noises are worked out once on a coarse grid (and once a row), then read off it.
  const edges = Array.from(
    { length: LAWN_PX },
    (_, y) => (tileFbm(0.1, y / LAWN_PX, 6, 2, SEED) - 0.5) * 0.05,
  );
  const G = 64;
  const coarse = Array.from({ length: G * G }, (_, i) =>
    tileFbm((i % G) / G, Math.floor(i / G) / G, 4, 4, SEED + 1),
  );
  const patchAt = (u: number, v: number): number => {
    const fx = u * G;
    const fy = v * G;
    const x0 = Math.floor(fx) % G;
    const y0 = Math.floor(fy) % G;
    const tx = fx - Math.floor(fx);
    const ty = fy - Math.floor(fy);
    const at = (i: number, j: number): number => coarse[((y0 + j) % G) * G + ((x0 + i) % G)] ?? 0.5;
    const top = at(0, 0) + (at(1, 0) - at(0, 0)) * tx;
    const bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * tx;
    return top + (bottom - top) * ty;
  };
  for (let y = 0; y < LAWN_PX; y++)
    for (let x = 0; x < LAWN_PX; x++) {
      const u = x / LAWN_PX;
      const v = y / LAWN_PX;
      // Two mown stripes whose edges are not quite straight.
      const sx = (u + (edges[y] ?? 0) + 1) % 1;
      const light = sx < 0.5 ? 1 : 0;
      const soften = Math.min(1, Math.abs(sx - 0.5) * 60) * Math.min(1, Math.min(sx, 1 - sx) * 60);
      const stripe = mix(DARK, LIGHT, light * soften + (1 - soften) * 0.5);
      // Two grasses wander over it.
      const tone = mix(BLUE, YELLOW, Math.max(0, Math.min(1, (patchAt(u, v) - 0.3) * 2.4)));
      const m = mix(stripe, tone, 0.34);
      const fine = 0.92 + 0.16 * hash2(x, y, SEED + 2);
      const i = (y * LAWN_PX + x) * 4;
      img.data[i] = Math.min(255, m[0] * fine * 255);
      img.data[i + 1] = Math.min(255, m[1] * fine * 255);
      img.data[i + 2] = Math.min(255, m[2] * fine * 255);
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const r = dice(SEED + 3);
  // Darker damp spots.
  for (let i = 0; i < 6; i++)
    wrapped(r() * LAWN_PX, r() * LAWN_PX, 70, (x, y) =>
      soft(ctx, x, y, 40 + r() * 30, 26 + r() * 20, [0.12, 0.28, 0.2], 0.3),
    );
  // Blade streaks: short strokes along the way the grass lies, light and dark.
  for (let i = 0; i < 2600; i++) {
    const x = r() * LAWN_PX;
    const y = r() * LAWN_PX;
    const len = 5 + r() * 9;
    const hi = r() > 0.5;
    ctx.strokeStyle = hi
      ? css([0.8, 0.92, 0.5], 0.2 + r() * 0.12)
      : css([0.12, 0.3, 0.2], 0.16 + r() * 0.12);
    ctx.lineWidth = 0.9 + r() * 0.8;
    wrapped(x, y, len, (px, py) => {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + (r() - 0.5) * 3, py - len);
      ctx.stroke();
    });
  }
  // Clover in a few patches: small trefoils, lighter.
  for (let k = 0; k < 5; k++) {
    const cx = r() * LAWN_PX;
    const cy = r() * LAWN_PX;
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.283;
      const d = Math.sqrt(r()) * 34;
      wrapped(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 8, (x, y) => {
        ctx.fillStyle = css([0.52, 0.74, 0.36], 0.9, 0.9 + r() * 0.4);
        for (let n = 0; n < 3; n++) {
          ctx.beginPath();
          ctx.arc(x + Math.cos(n * 2.09 + r()) * 2.2, y + Math.sin(n * 2.09) * 2.2, 2.1, 0, 6.283);
          ctx.fill();
        }
      });
    }
  }
  // Daisies, mostly in drifts, a few alone.
  for (let i = 0; i < 34; i++) {
    const drift = i < 22 ? 12 : 0;
    const x = (i < 22 ? (i % 3) * 170 + 60 : r() * LAWN_PX) + (r() - 0.5) * drift * 5;
    const y = (i < 22 ? Math.floor(i / 3) * 70 + 30 : r() * LAWN_PX) + (r() - 0.5) * drift * 3;
    wrapped(x, y, 6, (px, py) => {
      ctx.fillStyle = css([0.96, 0.95, 0.88], 0.92);
      ctx.beginPath();
      ctx.ellipse(px, py, 2.8, 2.1, r() * 3, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = css([0.96, 0.78, 0.22]);
      ctx.fillRect(px - 0.7, py - 0.7, 1.4, 1.4);
    });
  }
  return c;
}

/** The lawn as a repeating texture, mipmapped so far rows read finer; null where there is no canvas. */
export function bakeLawnTexture(): CanvasTexture | null {
  const c = paintLawn();
  if (!c) return null;
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  t.flipY = false;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
