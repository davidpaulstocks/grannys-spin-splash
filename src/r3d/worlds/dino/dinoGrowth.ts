/** What stands in the valley as real geometry: tree ferns whose fronds reach out all round, and the ribs of something very old. */

import { standAt, type Stage } from '../../diorama/dioramaRules';
import { blob, hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { RIBS as B, type Tree } from './dino.data';
import { dot, mul, pick, uvOf } from './dinoKit';

/** A tree fern: a scaly trunk that leans, then a crown of long fronds, those behind first. */
export function treeFern(b: Builder, s: Stage, t: Tree): void {
  const { x, z, h } = standAt(s, t);
  const haze = hazeAt(s, t.z);
  const lit = [t.lit, t.lit, t.lit];
  const y0 = s.floorY;
  const tall = h * 0.72;
  const phase = (x * 0.013 + z * 0.007) % 6.283;
  blob(b, [x + h * 0.06, y0, z + h * 0.05], h * 0.2, h * 0.08, 0.4);
  const [u0, v0, u1, v1] = uvOf('trunk');
  const n = 5;
  const spine = (k: number): readonly [number, number] => [x + h * t.lean * k * k, y0 + tall * k];
  let last: [number, number] | null = null;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const [px, py] = spine(k);
    const w = h * (0.062 - 0.024 * k + 0.03 * (1 - k) ** 6);
    const v = v1 + (v0 - v1) * k;
    const row: [number, number] = [
      b.point([px - w, py, z], u0, v, lit, 1, KIND.prop, haze, 0.1 * k, phase),
      b.point([px + w, py, z], u1, v, lit, 1, KIND.prop, haze, 0.1 * k, phase),
    ];
    if (last) b.quad(row[0], row[1], last[1], last[0]);
    last = row;
  }
  const [tx, ty] = spine(1);
  const leaves = [...Array(t.fronds).keys()]
    .map((i) => ({ i, a: ((i + 0.5) / t.fronds) * Math.PI * 2 }))
    .sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
  for (const { i, a } of leaves) frond(b, [tx, ty, z], h * t.long * (0.88 + 0.2 * Math.sin(i * 2.4)), a, t.lit * (0.8 + 0.24 * (0.5 - 0.5 * Math.cos(a))) , haze, phase + i);
}

/** One frond: a card bent along its rib, reaching out by `a` (0 to the right, a quarter turn toward the eye) and falling at its tip. */
function frond(b: Builder, at: readonly [number, number, number], long: number, a: number, k: number, haze: number, phase: number): void {
  const [u0, v0, u1, v1] = uvOf('frond');
  const [dx, dz] = [Math.cos(a), Math.sin(a)];
  const rise = 0.62 - 0.22 * Math.max(0, dz);
  const spine = (t: number): readonly [number, number, number] => [
    at[0] + dx * long * t,
    at[1] + long * (rise * t - 1.02 * t * t),
    at[2] + dz * long * t * 0.8,
  ];
  const n = 4;
  let last: [number, number] | null = null;
  const rgb = [k, k, k];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = spine(t);
    const q = spine(Math.min(1, t + 0.02));
    const o = spine(Math.max(0, t - 0.02));
    let [nx, ny] = [-(q[1] - o[1]), q[0] - o[0]];
    const len = Math.hypot(nx, ny);
    const w = long * 0.17;
    // A frond that comes at the eye is seen from above: it keeps its width.
    [nx, ny] = len < long * 0.008 ? [1, 0] : [nx / len, ny / len];
    const u = u0 + (u1 - u0) * t;
    const row: [number, number] = [
      b.point([p[0] + nx * w, p[1] + ny * w, p[2]], u, v0, rgb, 1, KIND.prop, haze, 0.75 * t, phase),
      b.point([p[0] - nx * w, p[1] - ny * w, p[2]], u, v1, rgb, 1, KIND.prop, haze, 0.75 * t, phase),
    ];
    if (last) b.quad(last[0], row[0], row[1], last[1]);
    last = row;
  }
}

/** The ribs: pairs that rise out of the ground and close over, farthest first, a knobbly spine under them. */
export function ribs(b: Builder, s: Stage): void {
  const at = pick(s, B.at);
  const { x, h } = standAt(s, at);
  const y = s.floorY;
  blob(b, [x + h * 0.1, y + 0.3, at.z * s.d - h * 0.3], h * 0.95, h * 0.5, 0.4);
  for (let i = B.pairs - 1; i >= 0; i--) {
    const size = h * (B.sizes[i] ?? 1);
    const z = at.z * s.d - i * B.step * h * 0.5;
    const haze = hazeAt(s, z / s.d) * 0.7;
    const cx = x + i * B.drift * h * 0.5;
    patchOfEarth(b, [cx, y + 0.5, z], size * B.half, haze);
    for (const d of [-1, 1]) rib(b, [cx, y, z], size, d, haze);
  }
}

const patchOfEarth = (b: Builder, at: readonly [number, number, number], half: number, haze: number): void => {
  for (const d of [-1, 1]) {
    const p = (u: number, v: number): number => b.point([at[0] + d * half + u * half * 0.24, at[1], at[2] + v * half * 0.12], u, v, [1, 1, 1], 0.4, KIND.blob, haze);
    b.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1));
  }
};

/** One rib: a tapering bow from the ground up and in, an Ink edge, a lit side and a shaded one. */
function rib(b: Builder, at: readonly [number, number, number], h: number, side: number, haze: number): void {
  const n = 9;
  const mid = (t: number): readonly [number, number] => {
    const a = -0.4 + t * 1.68;
    return [at[0] + side * h * B.half * (Math.cos(a) * 1.08 - 0.02), at[1] + h * (0.34 + Math.sin(a) * 0.66)];
  };
  const strip = (lo: number, hi: number, rgb: Rgb, grow: number): void => {
    let last: [number, number] | null = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [px, py] = mid(t);
      const [qx, qy] = mid(t + 0.02);
      const l = Math.hypot(qx - px, qy - py) || 1;
      // Out from the rib's own line, to the left of it on the left rib and to the left on the right one: the sun is on the left.
      let [nx, ny] = [-(qy - py) / l, (qx - px) / l];
      if (nx > 0 || (nx === 0 && ny < 0)) [nx, ny] = [-nx, -ny];
      const w = h * B.thick * (1.2 - 1.05 * t) + grow;
      const row: [number, number] = [
        dot(b, [px + nx * w * lo, py + ny * w * lo, at[2]], rgb, haze),
        dot(b, [px + nx * w * hi, py + ny * w * hi, at[2]], rgb, haze),
      ];
      if (last) b.quad(last[0], last[1], row[1], row[0]);
      last = row;
    }
  };
  const e = h * 0.016;
  strip(-1, 1, B.ink, e);
  strip(-1, 1, B.shade, 0);
  strip(-0.25, 1, B.bone, 0);
  strip(0.55, 0.86, mul(B.bone, 1.08), 0);
}

