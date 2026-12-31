/** The solid things about the oasis as geometry: the rock arch, the nomads' tent with its swooping striped roof, the columns of the ruin. Pure of Phaser; each is drawn from its back to its front. */

import { standAt, type Stage } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { ARCH, RUIN, TENT, type DesertProp } from './desert.data';
import { uvOf, type V3 } from './desertLand';

/** The dark things throw on the sand. */
const DARK: Rgb = [0.34, 0.14, 0.32];
const times = (c: Rgb, k: number): Rgb => c.map((v) => v * k);

function plain(b: Builder, pts: readonly [V3, V3, V3, V3], top: Rgb, foot: Rgb, a: number, haze: number, last = a): void {
  const q = pts.map((p, i) => b.point(p, 0, 0, i < 2 ? top : foot, i < 2 ? a : last, KIND.plain, haze, -1));
  b.quad(q[0] ?? 0, q[1] ?? 0, q[2] ?? 0, q[3] ?? 0);
}

/** The arch's outline at `t` (0 its left foot, 1 its right one): the outer edge and the hole's, across and up, in shares of its height. */
export function archAt(t: number): { readonly out: readonly [number, number]; readonly hole: readonly [number, number] } {
  const a = Math.PI * (1 - t);
  const rough = 1 + Math.sin(t * 23) * 0.045 + Math.sin(t * 41 + 1) * 0.03;
  const { hole, w } = ARCH;
  return {
    out: [Math.cos(a) * w * rough * (1 + 0.1 * (1 - Math.sin(a))), Math.pow(Math.sin(a), 0.66) * rough * 0.97],
    hole: [hole.x + Math.cos(a) * hole.w * (1 + Math.sin(t * 17) * 0.05), Math.pow(Math.sin(a), 0.8) * hole.h * (1 + Math.sin(t * 13 + 2) * 0.04)],
  };
}

export function arch(b: Builder, s: Stage): void {
  const st = standAt(s, s.tall ? ARCH.tall : ARCH.wide);
  const haze = hazeAt(s, st.z / s.d) * 0.3;
  const [u0, v0, u1, v1] = uvOf('rock');
  const deep = ARCH.thick * st.h;
  const uv = ([x, y]: readonly [number, number]): readonly [number, number] => [
    u0 + (u1 - u0) * Math.min(1, Math.max(0, 0.5 + x / (2.5 * ARCH.w))),
    v0 + (v1 - v0) * Math.min(1, Math.max(0, 1 - y / 1.08)),
  ];
  const at = (p: readonly [number, number], back: number, rgb: Rgb): number =>
    b.point([st.x + p[0] * st.h, s.floorY + p[1] * st.h, st.z - back * deep], ...uv(p), rgb, 1, KIND.prop, haze, -1);
  plain(b, [
    [st.x - ARCH.w * st.h, s.floorY, st.z], [st.x + ARCH.w * 1.2 * st.h, s.floorY, st.z],
    [st.x + ARCH.w * 1.7 * st.h, s.floorY, st.z + deep * 2.2], [st.x - ARCH.w * 0.7 * st.h, s.floorY, st.z + deep * 2],
  ], DARK, DARK, 0.4, 0, 0);
  const n = ARCH.steps;
  // The thickness first (the outside, then the throat): the front face covers what turns away.
  for (const [edge, tone] of [['out', 0.74], ['hole', 0.62]] as const)
    for (let i = 0; i < n; i++) {
      const [p, q] = [archAt(i / n)[edge], archAt((i + 1) / n)[edge]];
      // The throat's right side catches the sun that comes from the left.
      const lit = edge === 'hole' ? tone + 0.42 * (i / n) : tone + 0.3 * (1 - i / n);
      const c: Rgb = [lit, lit * 0.86, lit * 0.95];
      b.quad(at(p, 1, times(c, 0.85)), at(q, 1, times(c, 0.85)), at(q, 0, c), at(p, 0, c));
    }
  for (let i = 0; i < n; i++) {
    const [p, q] = [archAt(i / n), archAt((i + 1) / n)];
    const k = (x: number): Rgb => [0.98 - 0.2 * (x / ARCH.w), 0.84 - 0.2 * (x / ARCH.w), 0.86 - 0.1 * (x / ARCH.w)];
    b.quad(at(p.out, 0, k(p.out[0])), at(q.out, 0, k(q.out[0])), at(q.hole, 0, k(q.hole[0])), at(p.hole, 0, k(p.hole[0])));
  }
}

const CREAM: Rgb = [1, 0.93, 0.8];
const CORAL: Rgb = [0.95, 0.42, 0.42];
/** The roof's stripes on one face, and its bands on the way up. */
const STRIPES = 6;

/** Half the roof's width at `v` (0 the eaves, 1 the peak): it swoops in, then runs up to the pole. */
export const roofAt = (v: number): { readonly half: number; readonly up: number } => {
  const up = TENT.wall + (1.16 - TENT.wall) * v;
  return { half: (TENT.half + TENT.eave) * Math.pow(1 - v, 1.7) + 0.012, up };
};

export function tent(b: Builder, s: Stage): void {
  const p = s.tall ? TENT.tall : TENT.wide;
  const st = standAt(s, p);
  const haze = hazeAt(s, st.z / s.d);
  const a = (p.turn * Math.PI) / 180;
  const [c, n] = [Math.cos(a), Math.sin(a)];
  /** A point `x` along the front and `z` out of the middle of the floor, both in shares of its height. */
  const at = (x: number, up: number, z: number): V3 => [
    st.x + (x * c + z * n) * st.h,
    s.floorY + up * st.h,
    st.z + (-x * n + z * c) * st.h,
  ];
  const [w, d] = [TENT.half, TENT.deep / 2];
  plain(b, [at(-w, 0, d), at(w, 0, d), at(w + 0.5, 0, d + 0.62), at(-w + 0.2, 0, d + 0.5)], DARK, DARK, 0.4, 0, 0);
  // Its right wall, in the shade: stripes from front to back.
  for (let i = 0; i < STRIPES; i++) {
    const [z0, z1] = [d - (2 * d * i) / STRIPES, d - (2 * d * (i + 1)) / STRIPES];
    const col = i % 2 ? CORAL : CREAM;
    plain(b, [at(w, TENT.wall, z0), at(w, TENT.wall, z1), at(w, 0, z1), at(w, 0, z0)], [0.62 * (col[0] ?? 1), 0.52 * (col[1] ?? 1), 0.66 * (col[2] ?? 1)], [0.74 * (col[0] ?? 1), 0.6 * (col[1] ?? 1), 0.7 * (col[2] ?? 1)], 1, haze);
  }
  face(b, 'tent', [at(-w, TENT.wall, d), at(w, TENT.wall, d), at(w, 0, d), at(-w, 0, d)], [0.96, 0.92, 0.9], [1.04, 1, 0.97], haze);
  // The roof: its right side, then the front.
  const bands = 5;
  for (const side of ['right', 'front'] as const)
    for (let i = 0; i < STRIPES; i++)
      for (let j = bands - 1; j >= 0; j--) {
        const [lo, hi] = [roofAt(j / bands), roofAt((j + 1) / bands)];
        const [x0, x1] = [(2 * i) / STRIPES - 1, (2 * (i + 1)) / STRIPES - 1];
        const k = d / w;
        const q = (x: number, r: { readonly half: number; readonly up: number }): V3 =>
          side === 'front' ? at(x * r.half, r.up, r.half * k) : at(r.half, r.up, -x * r.half * k);
        const col = i % 2 ? CREAM : CORAL;
        const tone = (v: number): Rgb =>
          side === 'front'
            ? times(col, 0.88 + 0.2 * v - 0.05 * x0)
            : [(col[0] ?? 1) * (0.66 + 0.1 * v), (col[1] ?? 1) * (0.5 + 0.1 * v), (col[2] ?? 1) * (0.66 + 0.1 * v)];
        plain(b, [q(x0, hi), q(x1, hi), q(x1, lo), q(x0, lo)], tone((j + 1) / bands), tone(j / bands), 1, haze);
      }
  const e = roofAt(0);
  const z = (e.half * d) / w;
  face(b, 'valance', [at(-e.half, e.up + 0.01, z), at(e.half, e.up + 0.01, z), at(e.half, e.up - 0.1, z), at(-e.half, e.up - 0.1, z)], [1, 1, 1], [0.92, 0.9, 0.92], haze);
  // The pole's gold tip and a pennant on the wind.
  const tip = roofAt(1).up;
  plain(b, [at(-0.014, tip + 0.16, 0), at(0.014, tip + 0.16, 0), at(0.014, tip - 0.02, 0), at(-0.014, tip - 0.02, 0)], [1, 0.8, 0.3], [0.8, 0.5, 0.24], 1, haze);
  plain(b, [at(0.014, tip + 0.16, 0), at(0.24, tip + 0.1, 0), at(0.24, tip + 0.09, 0), at(0.014, tip + 0.03, 0)], [0.2, 0.78, 0.72], [0.12, 0.6, 0.6], 1, haze);
}

/** One painted face, its corners top-left, top-right, bottom-right, bottom-left. */
function face(b: Builder, id: DesertProp, pts: readonly [V3, V3, V3, V3], top: Rgb, foot: Rgb, haze: number): void {
  const [u0, v0, u1, v1] = uvOf(id);
  const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const;
  const q = pts.map((p, i) => b.point(p, uv[i]?.[0] ?? 0, uv[i]?.[1] ?? 0, i < 2 ? top : foot, 1, KIND.prop, haze, -1));
  b.quad(q[0] ?? 0, q[1] ?? 0, q[2] ?? 0, q[3] ?? 0);
}

/** The ruin: round columns of carved stone, one of them broken, and the beam the first two still carry. */
export function ruin(b: Builder, s: Stage): void {
  const all = (s.tall ? RUIN.tall : RUIN.wide).map((r) => ({ ...standAt(s, r), upTo: r.up }));
  const [u0, v0, u1, v1] = uvOf('stone');
  for (const st of all) {
    const haze = hazeAt(s, st.z / s.d) * 0.8;
    const r = RUIN.r * st.h;
    const y = (up: number): number => s.floorY + up * st.h;
    plain(b, [[st.x - r, y(0), st.z], [st.x + r, y(0), st.z], [st.x + r * 5, y(0), st.z + st.h * 0.5], [st.x + r * 2.4, y(0), st.z + st.h * 0.55]], DARK, DARK, 0.42, 0, 0);
    const drum = (from: number, to: number, wide: number, vt: number, vb: number): void => {
      for (let i = 0; i < RUIN.facets; i++) {
        const [a0, a1] = [Math.PI * (1 - i / RUIN.facets), Math.PI * (1 - (i + 1) / RUIN.facets)];
        const p = (a: number, up: number, v: number): number => {
          // The sun is at the left, a little toward the eye.
          const lit = 0.66 + 0.5 * Math.max(0, Math.cos(a - 2.5));
          return b.point([st.x + Math.cos(a) * r * wide, y(up), st.z + Math.sin(a) * r * wide], u0 + (u1 - u0) * (1 - a / Math.PI), v, [lit * 1.04, lit * 0.94, lit * 0.98], 1, KIND.prop, haze, -1);
        };
        b.quad(p(a0, to, vt), p(a1, to, vt), p(a1, from, vb), p(a0, from, vb));
      }
    };
    const whole = st.upTo === 1;
    const v = (k: number): number => v0 + (v1 - v0) * k;
    drum(0, 0.1, 1.45, v(0.9), v(1));
    drum(0.1, whole ? 0.88 : st.upTo, 1, v(whole ? 0.12 : 0.5), v(0.9));
    if (whole) drum(0.88, 1, 1.5, v(0), v(0.12));
    else plain(b, [[st.x - r * 0.9, y(st.upTo + 0.05), st.z - r * 0.4], [st.x + r * 0.6, y(st.upTo - 0.02), st.z - r * 0.4], [st.x + r * 0.98, y(st.upTo), st.z + r * 0.1], [st.x - r * 0.98, y(st.upTo), st.z + r * 0.1]], [0.98, 0.8, 0.66], [0.9, 0.7, 0.6], 1, haze);
  }
  const [p, q] = [all[0], all[1]];
  if (!p || !q) return;
  const [l, r] = p.x < q.x ? [p, q] : [q, p];
  const o = RUIN.r * 2 * p.h;
  const top = s.floorY + p.h * (1 + RUIN.beam);
  const [x0, x1, z] = [l.x - o, r.x + o, Math.max(l.z, r.z) + RUIN.r * 1.4 * p.h];
  const haze = hazeAt(s, p.z / s.d) * 0.8;
  face(b, 'brick', [[x0, top, z], [x1, top, z], [x1, s.floorY + p.h, z], [x0, s.floorY + p.h, z]], [1.06, 0.98, 0.92], [0.92, 0.82, 0.86], haze);
}
