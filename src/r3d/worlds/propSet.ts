/**
 * A place's set of painted props, stood up as paper cut-outs from an atlas of boxes (the Toy Shop's and the Workshop's): the stand,
 * the quad and the soft shadow of one prop, from a row of data. A world gives its props' boxes, where they stand (tall and wide
 * views), which lie flat and which hang; the code is shared.
 */

import { AIR } from '../diorama/diorama.data';
import { standAt, type Stage, type Stand } from '../diorama/dioramaRules';
import { Builder, blob, hazeAt } from '../diorama/stageBuilder';
import { KIND } from '../diorama/stageMaterial';

/** The inset that keeps a neighbour's colour out of a prop's edge pixels. */
const INSET = 1.5;

export interface SetProp {
  readonly prop: string;
  readonly x: number;
  readonly z: number;
  readonly h: number;
  readonly flip?: boolean;
  readonly lit?: number;
  readonly sway?: number;
  /** Left out on a slow device. */
  readonly extra?: boolean;
  /** Raised off the floor, a share of its own height (a thing hung on the wall). */
  readonly lift?: number;
}

export interface PropSetData {
  readonly boxes: Readonly<Record<string, readonly number[]>>;
  readonly size: { readonly w: number; readonly h: number };
  /** Props lying flat on the floor. */
  readonly flat: ReadonlySet<string>;
  /** Props that hang by the top (the sway is at the foot). */
  readonly hangers: ReadonlySet<string>;
}

export interface SetStanding extends Stand {
  readonly prop: string;
  readonly flip: boolean;
  readonly lit: number;
  readonly sway: number;
}

export const standing = (s: Stage, p: SetProp): SetStanding => {
  const at = standAt(s, p);
  return {
    ...at,
    y: at.y + (p.lift ?? 0) * at.h,
    prop: p.prop,
    flip: !!p.flip,
    lit: p.lit ?? 1,
    sway: p.sway ?? 0,
  };
};

const box = (d: PropSetData, prop: string): readonly number[] => d.boxes[prop] ?? [0, 0, 1, 1];

/** One prop, standing (or lying) in the set. */
export function drawSetProp(d: PropSetData, b: Builder, s: Stage, p: SetStanding): void {
  const [bx = 0, by = 0, bw = 1, bh = 1] = box(d, p.prop);
  const w = (p.h * bw) / bh;
  const u0 = (bx + INSET) / d.size.w;
  const u1 = (bx + bw - INSET) / d.size.w;
  const v0 = (by + INSET) / d.size.h;
  const v1 = (by + bh - INSET) / d.size.h;
  const l = p.flip ? u1 : u0;
  const r = p.flip ? u0 : u1;
  const haze = hazeAt(s, p.z / s.d);
  const rgb = [p.lit, p.lit, p.lit];
  const phase = (p.x * 0.013 + p.z * 0.007) % 6.283;
  if (d.flat.has(p.prop)) {
    const deep = (w * bh) / bw / 2;
    const q = (x: number, z: number, u: number, v: number): number =>
      b.point([p.x + x, s.floorY + 1, p.z + z], u, v, rgb, 1, KIND.prop, haze);
    b.quad(q(-w / 2, -deep, l, v0), q(w / 2, -deep, r, v0), q(w / 2, deep, r, v1), q(-w / 2, deep, l, v1));
    return;
  }
  const hang = d.hangers.has(p.prop);
  const q = (x: number, y: number, u: number, v: number, sway: number): number =>
    b.point([p.x + x, p.y + y, p.z], u, v, rgb, 1, KIND.prop, haze, sway, phase);
  b.quad(
    q(-w / 2, p.h, l, v0, hang ? 0 : p.sway),
    q(w / 2, p.h, r, v0, hang ? 0 : p.sway),
    q(w / 2, 0, r, v1, hang ? p.sway : 0),
    q(-w / 2, 0, l, v1, hang ? p.sway : 0),
  );
}

/** The soft dark under a standing prop (none for one that lies, hangs or is lifted off the floor). */
export function setShadow(d: PropSetData, b: Builder, s: Stage, p: SetStanding): void {
  if (d.flat.has(p.prop) || p.y > s.floorY + p.h * 0.5 || d.hangers.has(p.prop)) return;
  const [, , bw = 1, bh = 1] = box(d, p.prop);
  const w = (p.h * bw) / bh;
  blob(b, [p.x + p.h * 0.04, s.floorY, p.z + p.h * 0.06], w * 0.46, Math.min(w * 0.12, p.h * 0.2), AIR.blob);
}

/** Everything of a place's props in one view, with the depth at and beyond which they are drawn first (farthest first). */
export function drawSet(
  d: PropSetData,
  b: Builder,
  s: Stage,
  all: readonly SetStanding[],
  shadowFrom: number,
): void {
  const sorted = [...all].sort((p, q) => p.z - q.z);
  for (const p of sorted.filter((q) => q.z < shadowFrom)) drawSetProp(d, b, s, p);
  const front = sorted.filter((q) => q.z >= shadowFrom);
  // Every shadow lies on the floor before anything in front stands on it.
  for (const p of front) setShadow(d, b, s, p);
  for (const p of front) drawSetProp(d, b, s, p);
}
