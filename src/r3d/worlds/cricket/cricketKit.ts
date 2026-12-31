/** Small sums every part of the Cricket Pitch's stage shares: where the fence line is, where a thing lies on the sheet, and one lit or painted face. */

import { FLOOR } from '../../diorama/diorama.data';
import type { Stage } from '../../diorama/dioramaRules';
import type { Builder, Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, SHEET, type CricketProp } from './cricket.data';

/** The far end of the field of play (where the Garden's fence stands). */
export const fenceZ = (s: Stage): number => (s.tall ? FLOOR.fence.tall : FLOOR.fence.wide);

export const pick = (s: Stage, v: { readonly tall: number; readonly wide: number }): number =>
  s.tall ? v.tall : v.wide;

/** Keeps a neighbour's colour out of the edge. */
const INSET = 1.5;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: CricketProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [
    (x + INSET) / SHEET.w,
    (y + INSET) / SHEET.h,
    (x + w - INSET) / SHEET.w,
    (y + h - INSET) / SHEET.h,
  ];
}

export type P3 = readonly [number, number, number];
export const mul = (c: Rgb, k: number): Rgb => c.map((v) => v * k);

/** One flat face of a plain colour through four corners; `foot` shades its last two (the lower edge). */
export function face(
  b: Builder,
  q: readonly [P3, P3, P3, P3],
  rgb: Rgb,
  haze: number,
  foot = 1,
  alpha = 1,
): void {
  const p = (at: P3, k: number): number =>
    b.point(at, 0, 0, mul(rgb, k), alpha, KIND.plain, haze);
  b.quad(p(q[0], 1), p(q[1], 1), p(q[2], foot), p(q[3], foot));
}

/** One painted face: the thing `id` stretched over four corners (upper left, upper right, lower right, lower left). */
export function painted(
  b: Builder,
  q: readonly [P3, P3, P3, P3],
  id: CricketProp,
  lit: number,
  haze: number,
): void {
  const [u0, v0, u1, v1] = uvOf(id);
  const rgb = [lit, lit, lit];
  const p = (at: P3, u: number, v: number): number =>
    b.point(at, u, v, rgb, 1, KIND.prop, haze);
  b.quad(p(q[0], u0, v0), p(q[1], u1, v0), p(q[2], u1, v1), p(q[3], u0, v1));
}

/** A round post standing at `x`, from `y0` to `y1`: a lit side, the middle, the shade, and an Ink edge each side. */
export function post(
  b: Builder,
  x: number,
  y0: number,
  y1: number,
  z: number,
  r: number,
  rgb: Rgb,
  haze: number,
  ink: Rgb,
): void {
  const strip = (l: number, w: number, c: Rgb): void =>
    face(b, [[x + l, y1, z], [x + w, y1, z], [x + w, y0, z], [x + l, y0, z]], c, haze, 0.9);
  strip(-r * 1.35, r * 1.35, ink);
  strip(-r, -r * 0.3, mul(rgb, 1.08));
  strip(-r * 0.3, r * 0.4, rgb);
  strip(r * 0.4, r, mul(rgb, 0.72));
}
