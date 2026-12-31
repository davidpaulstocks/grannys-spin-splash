/** Small sums every part of Dinosaur Valley's stage shares: where a thing lies on the sheet, one flat or painted face, a soft patch on the ground. */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import type { Builder, Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, SHEET, type DinoProp } from './dino.data';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B => (s.tall ? v.tall : v.wide);

/** Keeps a neighbour's colour out of the edge. */
const INSET = 1.5;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: DinoProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [(x + INSET) / SHEET.w, (y + INSET) / SHEET.h, (x + w - INSET) / SHEET.w, (y + h - INSET) / SHEET.h];
}

export type P3 = readonly [number, number, number];
export const mul = (c: Rgb, k: number): Rgb => c.map((v) => v * k);
export const blend = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => v + ((b[i] ?? 0) - v) * k);

/** One point of a plain colour. */
export const dot = (b: Builder, at: P3, rgb: Rgb, haze: number, alpha = 1): number =>
  b.point(at, 0, 0, rgb, alpha, KIND.plain, haze);

/** One flat face through four corners. */
export function face(b: Builder, q: readonly [P3, P3, P3, P3], rgb: Rgb, haze: number, alpha = 1): void {
  b.quad(dot(b, q[0], rgb, haze, alpha), dot(b, q[1], rgb, haze, alpha), dot(b, q[2], rgb, haze, alpha), dot(b, q[3], rgb, haze, alpha));
}

/** A round patch lying on the ground, turned `turn` radians: solid to `hard` of its size, then gone at its rim. */
export function patch(
  b: Builder,
  at: P3,
  half: readonly [number, number],
  turn: number,
  rgb: Rgb,
  alpha: number,
  haze: number,
  hard = 0.6,
  /** How much it narrows toward its far end, 0 to 1 (a toe). */
  taper = 0,
): void {
  const n = 12;
  const [c, d] = [Math.cos(turn), Math.sin(turn)];
  const ring = (k: number, a: number): number[] =>
    [...Array(n).keys()].map((i) => {
      const t = (i / n) * Math.PI * 2;
      const x = Math.cos(t) * half[0] * k * (1 - taper * Math.max(0, -Math.sin(t)));
      const z = Math.sin(t) * half[1] * k;
      return dot(b, [at[0] + x * c - z * d, at[1], at[2] + x * d + z * c], rgb, haze, a);
    });
  const mid = dot(b, at, rgb, haze, alpha);
  const [inner, outer] = [ring(hard, alpha), ring(1, 0)];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    b.index.push(mid, inner[i] ?? 0, inner[j] ?? 0);
    b.quad(inner[i] ?? 0, outer[i] ?? 0, outer[j] ?? 0, inner[j] ?? 0);
  }
}

/** How far inside its box a strip that repeats is cut, px. */
export const LAP = 8;

/** A strip of one painted thing repeated right across the view and past both sides of it. */
export function across(b: Builder, s: Stage, id: DinoProp, z: number, seen: number, haze: number): void {
  const h = (seen * s.height) / seenAt(z);
  const [, , bw, bh] = BOXES[id];
  // The strip is cut inside its box, where its picture runs on past the cut (`dinoBake.ts`), so no seam shows.
  const w = (h * (bw - LAP * 2)) / bh;
  const half = (s.width / 2 / seenAt(z)) * 1.2 + s.d * 0.2 * -z;
  const n = Math.ceil((half * 2) / w);
  const [, v0, , v1] = uvOf(id);
  const [u0, u1] = [(BOXES[id][0] + LAP) / SHEET.w, (BOXES[id][0] + bw - LAP) / SHEET.w];
  for (let i = 0; i < n; i++) {
    const x = -((n * w) / 2) + i * w;
    const p = (px: number, y: number, u: number, v: number): number =>
      b.point([px, s.floorY + y, z * s.d], u, v, [1, 1, 1], 1, KIND.prop, haze, 0, i);
    b.quad(p(x, h, u0, v0), p(x + w, h, u1, v0), p(x + w, 0, u1, v1), p(x, 0, u0, v1));
  }
}
