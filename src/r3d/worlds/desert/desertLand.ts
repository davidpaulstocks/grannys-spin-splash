/** The far land of the Desert as geometry: the dunes with their winding crests, the pyramids on the skyline, the camel track. Pure of Phaser; drawn farthest first. */

import { standAt, type Stage } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, PYRAMID, SHEET, TRACK, type DesertProp, type Dune, type Solid } from './desert.data';

export type V3 = readonly [number, number, number];
const INSET = 2;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: DesertProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [(x + INSET) / SHEET.w, (y + INSET) / SHEET.h, (x + w - INSET) / SHEET.w, (y + h - INSET) / SHEET.h];
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => v + ((b[i] ?? v) - v) * t);
/** The dunes' colours: the crest and the foot of the side in the sun, then of the side in the shade. */
const LIT: readonly [Rgb, Rgb] = [
  [1, 0.8, 0.56],
  [0.95, 0.68, 0.5],
];
const SHADE: readonly [Rgb, Rgb] = [
  [0.72, 0.42, 0.5],
  [0.86, 0.56, 0.5],
];
const ROWS = 9;

/** How far out the hill reaches at height `v` (0 the foot, 1 the top), 0 to 1. */
export const flank = (v: number): number => Math.acos(Math.sqrt(Math.min(1, Math.max(0, v)))) / (Math.PI / 2);

/** Where the crest lies across the hill at height `v`: at the top on its middle, then winding down toward the eye. */
export const crest = (v: number, bend: number): number =>
  flank(v) * bend + Math.sin(v * Math.PI * 1.6) * 0.09 * (1 - v);

export function dune(b: Builder, s: Stage, d: Dune): void {
  const st = standAt(s, d);
  const haze = hazeAt(s, d.z);
  const half = st.h * d.w;
  const row = (v: number): readonly [number, number, number, number] => {
    const y = s.floorY + st.h * v;
    // The crest runs toward the eye on its way down: the hill has a body when the eye slides.
    const z = st.z + (1 - v) * st.h * 0.9;
    const x = [-flank(v), crest(v, d.bend), flank(v) * 0.86] as const;
    const p = (k: 0 | 1 | 2, rgb: Rgb): number =>
      b.point([st.x + x[k] * half, y, k === 1 ? z : st.z], 0, 0, rgb, 1, KIND.plain, haze, -1);
    const [lit, dark] = [mix(LIT[1], LIT[0], v), mix(SHADE[1], SHADE[0], v)];
    return [p(0, mix(lit, LIT[1], 0.35)), p(1, mix(lit, [1, 0.88, 0.66], v * 0.6)), p(1, dark), p(2, mix(dark, SHADE[1], 0.5))];
  };
  let above = row(1);
  for (let i = 1; i <= ROWS; i++) {
    const here = row(1 - i / ROWS);
    b.quad(above[0], above[1], here[1], here[0]);
    b.quad(above[2], above[3], here[3], here[2]);
    above = here;
  }
}

/** Two faces of courses of stone, the near edge a little right of the middle: one in the sun, one in the shade. */
export function pyramid(b: Builder, s: Stage, d: Solid): void {
  const st = standAt(s, d);
  const [u0, v0, u1, v1] = uvOf('brick');
  const haze = hazeAt(s, d.z) * 0.8;
  const half = PYRAMID.half * st.h;
  const top: V3 = [st.x, s.floorY + st.h, st.z];
  const foot = (x: number, out: number): V3 => [st.x + x * half, s.floorY, st.z + out * st.h];
  const uv = (p: V3): readonly [number, number] => [
    u0 + (u1 - u0) * Math.min(1, Math.max(0, 0.5 + (p[0] - st.x) / (2 * half))),
    v0 + (v1 - v0) * (1 - (p[1] - s.floorY) / st.h),
  ];
  const face = (l: V3, r: V3, up: Rgb, low: Rgb): void => {
    const q = (p: V3, rgb: Rgb): number => b.point(p, ...uv(p), rgb, 1, KIND.prop, haze, -1);
    const [t, a, c] = [q(top, up), q(r, low), q(l, low)];
    b.quad(t, a, c, c);
  };
  const near = foot(PYRAMID.corner, PYRAMID.out);
  face(foot(-1, 0), near, [1.12, 1.02, 0.9], [1.04, 0.9, 0.82]);
  face(near, foot(1, 0), [0.72, 0.52, 0.68], [0.82, 0.6, 0.68]);
}

/** Where the camel track lies at step `i`: across (world units) and depth (a share of the eye's distance). */
export function trackAt(s: Stage, i: number): { readonly x: number; readonly z: number; readonly turn: number } {
  const t = i / (TRACK.prints - 1);
  // Even steps on the ground.
  const z = TRACK.from + (TRACK.to - TRACK.from) * t;
  const bend = (k: number): number => Math.sin(k * 4.6 + 0.5) * TRACK.wander * (s.width / 2) * (0.6 + k * 1.3);
  const dx = bend(t + 0.01) - bend(t - 0.01);
  const dz = 0.02 * (TRACK.to - TRACK.from) * s.d;
  return { x: bend(t) + (i % 2 ? 1 : -1) * TRACK.gait, z, turn: Math.atan2(dx, -dz) };
}

/** Two-toed prints, pressed into the sand one after another toward the dunes. */
export function track(b: Builder, s: Stage): void {
  const [u0, v0, u1, v1] = uvOf('print');
  for (let i = TRACK.prints - 1; i >= 0; i--) {
    const { x, z, turn } = trackAt(s, i);
    const [c, n] = [Math.cos(turn), Math.sin(turn)];
    const p = (a: number, d: number, u: number, v: number): number => {
      const [px, pz] = [a * TRACK.size, d * TRACK.size * 1.3];
      return b.point([x + px * c - pz * n, s.floorY + 1, z * s.d + px * n + pz * c], u, v, [1, 1, 1], 0.85, KIND.prop, hazeAt(s, z), -1);
    };
    b.quad(p(-1, -1, u0, v0), p(1, -1, u1, v0), p(1, 1, u1, v1), p(-1, 1, u0, v1));
  }
}
