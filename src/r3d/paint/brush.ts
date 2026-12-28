/** The two small pictures the paint is made from, worked out in code (pure, unit-tested): the ramp of washes, and a tile of brush marks. */

import { BRUSH, LOOKS, RAMP, WASHES, type Look, type Wash } from './paint.data';

export const RAMP_ROWS = Math.max(...Object.values(LOOKS)) + 1;

/** A wash at `at` (0 shadow to 1 light), eased between its stops. */
export function washAt(w: Wash, at: number): [number, number, number] {
  const next = w.findIndex((s) => s[0] >= at);
  const b = w[next < 0 ? w.length - 1 : next] as Wash[number];
  const a = w[next < 0 ? w.length - 1 : Math.max(0, next - 1)] as Wash[number];
  const t = b[0] > a[0] ? (at - a[0]) / (b[0] - a[0]) : 0;
  const k = t * t * (3 - 2 * t);
  return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
}

/** The ramp's pixels: RGBA, one row a look. */
export function rampPixels(): Uint8Array {
  const out = new Uint8Array(RAMP.width * RAMP_ROWS * 4).fill(255);
  for (const [look, row] of Object.entries(LOOKS) as [Look, number][])
    for (let x = 0; x < RAMP.width; x++)
      washAt(WASHES[look], x / (RAMP.width - 1)).forEach((v, c) => {
        out[(row * RAMP.width + x) * 4 + c] = Math.round(Math.min(1, v / RAMP.top) * 255);
      });
  return out;
}

/** A repeatable 0 to 1 for a lattice point. */
function hash(x: number, y: number, seed: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth noise that repeats every whole unit of `u` and `v`, with `nx` by `ny` lattice cells. */
function noise(u: number, v: number, nx: number, ny: number, seed: number): number {
  const [x, y] = [u * nx, v * ny];
  const [x0, y0] = [Math.floor(x), Math.floor(y)];
  const ease = (t: number): number => t * t * (3 - 2 * t);
  const [fx, fy] = [ease(x - x0), ease(y - y0)];
  const at = (i: number, j: number): number => hash((x0 + i) % nx, (y0 + j) % ny, seed);
  const top = at(0, 0) + (at(1, 0) - at(0, 0)) * fx;
  const low = at(0, 1) + (at(1, 1) - at(0, 1)) * fx;
  return top + (low - top) * fy;
}

/** Layers of it, each twice as fine and half as strong. */
function layers(u: number, v: number, nx: number, ny: number, n: number, seed: number): number {
  let [sum, all] = [0, 0];
  for (let i = 0; i < n; i++) {
    const k = 0.5 ** i;
    sum += k * noise(u, v, nx << i, ny << i, seed + i);
    all += k;
  }
  return sum / all;
}

/** The brush tile's pixels: red a soft wash, green long strokes along u, blue the paper's tooth, alpha a second wash. Worked out once; not to be written to. */
export function brushPixels(): Uint8Array {
  return (made ??= makeBrush());
}
let made: Uint8Array | undefined;

function makeBrush(): Uint8Array {
  const n = BRUSH.size;
  const planes = [0, 1, 2, 3].map(() => new Float32Array(n * n));
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [u, v, i] = [x / n, y / n, y * n + x];
      const wash = layers(u, v, 4, 4, 2, BRUSH.seed);
      [
        wash,
        layers(u, v, 2, 24, 2, BRUSH.seed + 10),
        layers(u, v, 32, 32, 2, BRUSH.seed + 20),
        layers(u, v, 3, 3, 2, BRUSH.seed + 30),
      ].forEach((value, c) => ((planes[c] as Float32Array)[i] = value));
    }
  const out = new Uint8Array(n * n * 4);
  planes.forEach((p, c) => {
    // Each fills the whole range, evenly about its middle.
    const sorted = [...p].sort((a, b) => a - b);
    const lo = sorted[Math.floor(p.length * 0.02)] ?? 0;
    const hi = sorted[Math.floor(p.length * 0.98)] ?? 1;
    p.forEach((v, i) => (out[i * 4 + c] = Math.max(0, Math.min(1, (v - lo) / (hi - lo))) * 255));
  });
  return out;
}
