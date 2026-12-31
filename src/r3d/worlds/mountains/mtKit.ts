/** Small sums every part of the Mountains' stage shares: where a thing lies on the sheet, a painted or a plain face, a strip across the view, a ribbon on the ground. */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, SHEET, type MountainProp } from './mountains.data';
import { bendAt } from './mtRules';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B =>
  s.tall ? v.tall : v.wide;
export type P3 = readonly [number, number, number];
/** Corners: upper left, upper right, lower right, lower left. */
export type Quad = readonly [P3, P3, P3, P3];
export const blend = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => v + ((b[i] ?? 0) - v) * k);
export const mul = (c: Rgb, k: number): Rgb => c.map((v) => v * k);

/** Keeps a neighbour's colour out of the edge. */
const INSET = 1.5;
/** Timber and rock do not lean with the paper's sway. */
const STILL = -1;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: MountainProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [
    (x + INSET) / SHEET.w,
    (y + INSET) / SHEET.h,
    (x + w - INSET) / SHEET.w,
    (y + h - INSET) / SHEET.h,
  ];
}
/** A thing's width to its height. */
export const shapeOf = (id: MountainProp): number => BOXES[id][2] / BOXES[id][3];

/** One point of a plain colour. */
export const dot = (b: Builder, at: P3, rgb: Rgb, haze: number, alpha = 1): number =>
  b.point(at, 0, 0, rgb, alpha, KIND.plain, haze, STILL);

export function plain(b: Builder, q: Quad, rgb: Rgb, haze: number, alpha = 1): void {
  const p = q.map((at) => dot(b, at, rgb, haze, alpha));
  b.quad(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0);
}

/** One painted face. */
export function face(b: Builder, id: MountainProp, q: Quad, lit: number, haze: number): void {
  const [u0, v0, u1, v1] = uvOf(id);
  const uv = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ] as const;
  const p = q.map((at, i) =>
    b.point(at, uv[i]?.[0] ?? 0, uv[i]?.[1] ?? 0, [lit, lit, lit], 1, KIND.prop, haze, STILL),
  );
  b.quad(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0);
}

/** How far inside its box a strip that repeats is cut, px. */
export const LAP = 8;

/** A strip of one painted thing repeated right across the view and past both sides of it; its foot is `drop` of its height under the meadow. */
export function across(
  b: Builder,
  s: Stage,
  id: MountainProp,
  z: number,
  seen: number,
  haze: number,
  drop = 0,
): void {
  const h = (seen * s.height) / seenAt(z);
  const [bx, , bw, bh] = BOXES[id];
  const w = (h * (bw - LAP * 2)) / bh;
  const half = (s.width / 2 / seenAt(z)) * 1.2 + s.d * 0.2 * -z;
  const n = Math.ceil((half * 2) / w);
  const [, v0, , v1] = uvOf(id);
  const [u0, u1] = [(bx + LAP) / SHEET.w, (bx + bw - LAP) / SHEET.w];
  const foot = s.floorY - h * drop;
  for (let i = 0; i < n; i++) {
    const x = -((n * w) / 2) + i * w;
    const p = (px: number, y: number, u: number, v: number): number =>
      b.point([px, foot + y, z * s.d], u, v, [1, 1, 1], 1, KIND.prop, haze, 0, i);
    b.quad(p(x, h, u0, v0), p(x + w, h, u1, v0), p(x + w, 0, u1, v1), p(x, 0, u0, v1));
  }
}

type Path = readonly (readonly [number, number, number])[];

/** A ribbon's middle and its half-width at `t`, in real lengths. */
export function spotOn(s: Stage, path: Path, t: number): { x: number; z: number; half: number } {
  const p = bendAt(path, t);
  const u = s.width / 2 / seenAt(p.z);
  return { x: p.x * u, z: p.z * s.d, half: p.w * u };
}

/** Lays one band of a ribbon on the ground: `wide(i, side)` its half-width there, as a share of the ribbon's. */
export function ribbon(
  b: Builder,
  s: Stage,
  path: Path,
  steps: number,
  wide: (i: number, side: number) => number,
  y: number,
  rgb: Rgb,
  alpha = 1,
  shift = 0,
): void {
  const spots = [...Array(steps + 1).keys()].map((i) => spotOn(s, path, i / steps));
  const ids = spots.map((p, i) => {
    const [q, r] = [spots[Math.max(0, i - 1)] ?? p, spots[Math.min(steps, i + 1)] ?? p];
    const [dx, dz] = [r.x - q.x, r.z - q.z];
    const l = Math.hypot(dx, dz) || 1;
    const haze = hazeAt(s, p.z / s.d) * 0.6;
    const put = (side: number): number => {
      const out = side * p.half * wide(i, side) + shift * p.half;
      return dot(b, [p.x + (out * dz) / l, s.floorY + y, p.z - (out * dx) / l], rgb, haze, alpha);
    };
    return [put(-1), put(1)] as const;
  });
  for (let i = 0; i < steps; i++)
    b.quad(ids[i]?.[0] ?? 0, ids[i]?.[1] ?? 0, ids[i + 1]?.[1] ?? 0, ids[i + 1]?.[0] ?? 0);
}
