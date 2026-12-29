/** A tiny noise in the manner of FastNoiseLite (value noise with a smooth fade and fractal sums), written for tiles that repeat: no dependency, no download. Pure. */

/** A hash of two lattice numbers and a seed, 0 to 1. */
export function hash2(x: number, y: number, seed: number): number {
  let h =
    Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const fade = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
const mod = (n: number, m: number): number => ((n % m) + m) % m;

/** Value noise at (x, y) in lattice cells, repeating every `period` cells. */
export function tileNoise(x: number, y: number, period: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = fade(x - x0);
  const fy = fade(y - y0);
  const at = (i: number, j: number): number =>
    hash2(mod(x0 + i, period), mod(y0 + j, period), seed);
  const a = at(0, 0) + (at(1, 0) - at(0, 0)) * fx;
  const b = at(0, 1) + (at(1, 1) - at(0, 1)) * fx;
  return a + (b - a) * fy;
}

/** Fractal noise over a tile: (u, v) in 0..1 across it, `cells` lattice cells at the first octave, each octave twice as fine and half as strong. 0 to 1. */
export function tileFbm(
  u: number,
  v: number,
  cells: number,
  octaves: number,
  seed: number,
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let c = cells;
  for (let i = 0; i < octaves; i++) {
    sum += amp * tileNoise(u * c, v * c, c, seed + i * 17);
    norm += amp;
    amp *= 0.5;
    c *= 2;
  }
  return sum / norm;
}
