/** Small sums every part of the Castle's hall shares: where a thing lies on the sheet, one painted or plain face, the hall's real lengths. */

import type { Stage } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { BOXES, HALL, SHEET, type CastleProp } from './castle.data';

export const pick = <A, B>(s: Stage, v: { readonly tall: A; readonly wide: B }): A | B =>
  s.tall ? v.tall : v.wide;
export type P3 = readonly [number, number, number];
export type Quad = readonly [P3, P3, P3, P3];
export const grey = (v: number): Rgb => [v, v, v];

/** Keeps a neighbour's colour out of the edge. */
const INSET = 2;
/** Stone does not lean with the paper's sway. */
const STILL = -1;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: CastleProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [
    (x + INSET) / SHEET.w,
    (y + INSET) / SHEET.h,
    (x + w - INSET) / SHEET.w,
    (y + h - INSET) / SHEET.h,
  ];
}

/** One painted face, its corners top left, top right, bottom right, bottom left; `lit` left to right, `foot` how much darker its foot is. */
export function face(
  b: Builder,
  s: Stage,
  id: CastleProp,
  q: Quad,
  lit: readonly [Rgb, Rgb],
  foot = 1,
  haze: number = HALL.haze,
): void {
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
    return b.point(
      at,
      uv[i]?.[0] ?? 0,
      uv[i]?.[1] ?? 0,
      rgb,
      1,
      KIND.prop,
      hazeAt(s, at[2] / s.d) * haze,
      STILL,
    );
  });
  b.quad(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0);
}

/** One plain face; `last` the colour of its two lower corners. */
export function plain(
  b: Builder,
  s: Stage,
  q: Quad,
  rgb: Rgb,
  last: Rgb = rgb,
  haze: number = HALL.haze,
  alpha = 1,
): void {
  const p = q.map((at, i) =>
    b.point(at, 0, 0, i < 2 ? rgb : last, alpha, KIND.plain, hazeAt(s, at[2] / s.d) * haze, STILL),
  );
  b.quad(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0);
}

/** The hall in real lengths. */
export interface Hall {
  /** Half its width. */
  readonly x: number;
  readonly floor: number;
  /** Where the walls end and the roof begins, and the roof's ridge. */
  readonly top: number;
  readonly ridge: number;
  readonly back: number;
  readonly near: number;
  /** One bay's length along the wall. */
  readonly bay: number;
  readonly bays: number;
  /** The columns: how many pairs, how far out from the wall, how wide. */
  readonly pairs: number;
  readonly out: number;
  readonly wide: number;
}

export function hallOf(s: Stage): Hall {
  const up = s.height * pick(s, HALL.up);
  const [back, near] = [HALL.back * s.d, HALL.near * s.d];
  const bays = HALL.left.length;
  const bay = (near - back) / bays;
  return {
    x: (s.width / 2) * pick(s, HALL.x),
    floor: s.floorY,
    top: s.floorY + up,
    ridge: s.floorY + up * (1 + HALL.ridge),
    back,
    near,
    bay,
    bays,
    pairs: pick(s, HALL.column.pairs),
    out: bay * pick(s, HALL.column.out),
    wide: bay * pick(s, HALL.column.w),
  };
}

/** Where a bay's middle is on its wall: `side` -1 left, 1 right; `i` from the far wall. */
export const bayMid = (h: Hall, i: number): number => h.back + (i + 0.5) * h.bay;
