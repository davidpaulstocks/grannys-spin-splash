/** Small sums every part of the Haunted House shares: where a thing lies on the sheet, one painted or plain face, the hall's real lengths. */

import type { Stage } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, HALL, SHEET, type HauntedProp } from './haunted.data';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B => (s.tall ? v.tall : v.wide);
export type P3 = readonly [number, number, number];
export type Quad = readonly [P3, P3, P3, P3];
export const grey = (v: number): Rgb => [v, v, v];

/** Keeps a neighbour's colour out of the edge. */
const INSET = 2;
/** Old wood does not lean with the paper's sway. */
const STILL = -1;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: HauntedProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [(x + INSET) / SHEET.w, (y + INSET) / SHEET.h, (x + w - INSET) / SHEET.w, (y + h - INSET) / SHEET.h];
}

/** One painted face, its corners top left, top right, bottom right, bottom left; `lit` left to right, `foot` how much darker its foot is. */
export function face(b: Builder, s: Stage, id: HauntedProp, q: Quad, lit: readonly [Rgb, Rgb], foot = 1, haze: number = HALL.haze): void {
  const [u0, v0, u1, v1] = uvOf(id);
  const uv = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ] as const;
  const p = q.map((at, i) => {
    const side = i === 0 || i === 3 ? lit[0] : lit[1];
    const rgb = i < 2 ? side : side.map((v) => v * foot);
    return b.point(at, uv[i]?.[0] ?? 0, uv[i]?.[1] ?? 0, rgb, 1, KIND.prop, hazeAt(s, at[2] / s.d) * haze, STILL);
  });
  b.quad(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0);
}

/** One plain face; `last` the colour of its two lower corners. */
export function plain(b: Builder, s: Stage, q: Quad, rgb: Rgb, last: Rgb = rgb, haze: number = HALL.haze, alpha = 1): void {
  const p = q.map((at, i) => b.point(at, 0, 0, i < 2 ? rgb : last, alpha, KIND.plain, hazeAt(s, at[2] / s.d) * haze, STILL));
  b.quad(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0);
}

/** The room in real lengths. */
export interface Room {
  /** Half its width at the floor, and at the ceiling: the walls lean in. */
  readonly x: number;
  readonly xTop: number;
  readonly floor: number;
  readonly top: number;
  readonly back: number;
  readonly near: number;
  /** One bay's length along the wall. */
  readonly bay: number;
  readonly bays: number;
}

export function roomOf(s: Stage): Room {
  const x = (s.width / 2) * pick(s, HALL.x);
  const [back, near] = [HALL.back * s.d, HALL.near * s.d];
  const bays = HALL.left.length;
  return {
    x,
    xTop: x * (1 - HALL.lean),
    floor: s.floorY,
    top: s.floorY + s.height * pick(s, HALL.up),
    back,
    near,
    bay: (near - back) / bays,
    bays,
  };
}

/** How far out the wall stands at height `y`. */
export const wallAt = (r: Room, y: number): number => r.x + ((r.xTop - r.x) * (y - r.floor)) / (r.top - r.floor);
