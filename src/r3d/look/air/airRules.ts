/** The arithmetic of the sky, light and air (pure, unit-tested): the noise the shader reads, the sky's bands, how many floaters a device gets, the camera's breath. */

import { FLOATERS, LIFE, SKY_BANDS } from './air.data';

/** Tileable value noise, `size` px square, two channels (R and G), as bytes for a texture (RGBA). */
export function noisePixels(size: number, seed: number): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  const hash = (x: number, y: number, s: number): number => {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2147483647)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const lattice = (u: number, v: number, cells: number, s: number): number => {
    const x = u * cells;
    const y = v * cells;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const at = (i: number, j: number): number =>
      hash(((i % cells) + cells) % cells, ((j % cells) + cells) % cells, s);
    const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
    const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
    return top + (bottom - top) * sy;
  };
  const fbm = (u: number, v: number, s: number): number => {
    let sum = 0;
    let amp = 0.5;
    let cells = 4;
    for (let o = 0; o < 4; o++) {
      sum += amp * lattice(u, v, cells, s + o);
      amp *= 0.5;
      cells *= 2;
    }
    return sum / 0.9375;
  };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;
      out[i] = Math.round(Math.min(1, fbm(u, v, seed)) * 255);
      out[i + 1] = Math.round(Math.min(1, fbm(u, v, seed + 17)) * 255);
      out[i + 2] = 255;
      out[i + 3] = 255;
    }
  return out;
}

/** The sky's tint at `t` (0 the top of the dome, 1 its foot): the bands blended. */
export function skyTint(t: number): readonly [number, number, number] {
  const a = Math.min(1, Math.max(0, t));
  for (let i = 1; i < SKY_BANDS.length; i++) {
    const lo = SKY_BANDS[i - 1];
    const hi = SKY_BANDS[i];
    if (!lo || !hi || a > hi.t) continue;
    const k = (a - lo.t) / Math.max(1e-6, hi.t - lo.t);
    return [0, 1, 2].map(
      (c) => (lo.rgb[c] ?? 1) + ((hi.rgb[c] ?? 1) - (lo.rgb[c] ?? 1)) * k,
    ) as unknown as readonly [number, number, number];
  }
  return SKY_BANDS[SKY_BANDS.length - 1]?.rgb ?? [1, 1, 1];
}

/** How many motes and petals a device gets. */
export function floaterCounts(
  weak: boolean,
  floaters: {
    readonly motes: { readonly full: number; readonly low: number };
    readonly petals: { readonly full: number; readonly low: number };
  } = FLOATERS,
): { readonly motes: number; readonly petals: number } {
  return weak
    ? { motes: floaters.motes.low, petals: floaters.petals.low }
    : { motes: floaters.motes.full, petals: floaters.petals.full };
}

export interface Breath {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
}

export const AT_REST: Breath = { x: 0, y: 0, vx: 0, vy: 0 };

/** One step of the eye's breath: a spring toward a slow wander, still on a weak device and while a pull is charging. */
export function breathe(
  b: Breath,
  ageS: number,
  dtMs: number,
  weak: boolean,
  dolly: number,
): Breath {
  const dt = Math.min(dtMs, 50) / 1000;
  const still = weak || dolly > LIFE.stillAt;
  const w = (n: number): number => Math.sin((ageS / (LIFE.periodS[n] ?? 9)) * Math.PI * 2);
  const tx = still ? 0 : LIFE.x * w(0);
  const ty = still ? 0 : LIFE.y * w(1);
  const vx = b.vx + (LIFE.k * (tx - b.x) - LIFE.c * b.vx) * dt;
  const vy = b.vy + (LIFE.k * (ty - b.y) - LIFE.c * b.vy) * dt;
  return { x: b.x + vx * dt, y: b.y + vy * dt, vx, vy };
}
