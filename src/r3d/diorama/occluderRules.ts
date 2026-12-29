/** Pure rules of the diorama's cover (unit-tested): where the leaves show on the play plane, how much of a creature they hide, and the path of each act. */

import {
  BEATS,
  CAN,
  COVER_PICS,
  coverPlaces,
  HIDDEN_SHARE,
  REACH,
  type CoverId,
} from './occluder.data';
import { standAt, type Stage } from './dioramaRules';

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A flat as it shows on the play plane: px from the plane's middle, y down. */
export interface Cover {
  readonly id: CoverId;
  /** The foot's middle. */
  readonly footX: number;
  readonly footY: number;
  readonly w: number;
  readonly h: number;
  /** The round of leaves. */
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
}

/** Every flat, seen from an eye at (`eye.x`, `eye.y`) up from the plane's middle and `eye.z` from it: it sways as the stage does. */
export function coversFor(
  s: Stage,
  eye: { x: number; y: number; z: number },
  peek?: boolean,
): Cover[] {
  return coverPlaces(s.tall, peek).map((p) => {
    const at = standAt(s, p);
    const k = eye.z / (eye.z - at.z);
    const pic = COVER_PICS[p.id];
    const h = at.h * k;
    const w = (h * pic.box[2]) / pic.box[3];
    const footX = eye.x + (at.x - eye.x) * k;
    const footY = -(eye.y + (at.y - eye.y) * k);
    return {
      id: p.id,
      footX,
      footY,
      w,
      h,
      x: footX + (pic.leaves.x - 0.5) * w,
      y: footY - (1 - pic.leaves.y) * h,
      rx: pic.leaves.rx * w,
      ry: pic.leaves.ry * h,
    };
  });
}

export const inLeaves = (c: Cover, x: number, y: number): boolean =>
  ((x - c.x) / c.rx) ** 2 + ((y - c.y) / c.ry) ** 2 <= 1;

const RINGS = [
  [0, 1],
  [0.5, 6],
  [0.88, 10],
] as const;

/** The share of a round body at (x, y) of radius `r` that the leaves cover, 0 to 1. */
export function coveredShare(c: Cover, x: number, y: number, r: number): number {
  let all = 0;
  let under = 0;
  for (const [k, n] of RINGS)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      all++;
      if (inLeaves(c, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k)) under++;
    }
  return under / all;
}

/** Out of water's reach: its middle and most of it are behind the leaves. */
export const isHidden = (c: Cover, x: number, y: number, r: number): boolean =>
  inLeaves(c, x, y) && coveredShare(c, x, y, r) > HIDDEN_SHARE;

export type ActKind = 'emerge' | 'duck' | 'vanish';

export interface Pose extends Point {
  readonly done: boolean;
}

const ease = (t: number): number => t * t * (3 - 2 * t);
const back = (t: number): number => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
const mix = (a: Point, b: Point, k: number): Point => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});

/** How long an act keeps its creature behind before it pops up, ms (from the act's start). */
export function popsAt(kind: ActKind, order: number): number {
  if (kind === 'emerge') return BEATS.wait + BEATS.after * Math.min(order, BEATS.groupMax - 1);
  return BEATS.duck + (kind === 'duck' ? BEATS.stay : BEATS.gone);
}

/** Where a creature of `size` is `ms` into an act, its own path having it at `own` now. */
export function actPose(
  kind: ActKind,
  order: number,
  ms: number,
  own: Point,
  c: Cover,
  size: number,
): Pose {
  const hide = { x: c.x, y: c.y + c.ry * 0.12 };
  if (kind !== 'emerge' && ms < BEATS.duck)
    return { ...mix(own, hide, ease(ms / BEATS.duck)), done: false };
  const up = ms - popsAt(kind, order);
  // One that vanishes is not seen again.
  if (up < 0 || kind === 'vanish') return { ...hide, done: up >= 0 };
  // Over the top of the leaves, then away to its own path.
  const over = { x: hide.x, y: c.y - c.ry - size * 0.2 };
  if (up < BEATS.pop) return { ...mix(hide, over, back(up / BEATS.pop)), done: false };
  const k = Math.min(1, (up - BEATS.pop) / BEATS.leave);
  return { ...mix(over, own, ease(k)), done: k >= 1 };
}

/** What an act asks of a creature. */
export interface Mover extends Point {
  readonly behaviour: string;
  readonly vx: number;
  readonly size: number;
  /** Has been on the field yet. */
  readonly entered: boolean;
}

/** The cover a creature that has only now come on would come out from behind, if any: the nearer one. */
export function emergeFrom(covers: readonly Cover[], m: Mover, width: number): Cover | null {
  if (!(CAN.emerge as readonly string[]).includes(m.behaviour)) return null;
  const far = (c: Cover): number => Math.hypot(c.x - m.x, c.y - m.y);
  const near = [...covers].sort((a, b) => far(a) - far(b))[0];
  return near && far(near) < REACH.enter * width ? near : null;
}

/** The cover a creature on its way out could vanish behind: ahead of it, near, and it is in the open now. */
export function vanishBehind(covers: readonly Cover[], m: Mover, width: number): Cover | null {
  if (!m.entered || !(CAN.vanish as readonly string[]).includes(m.behaviour)) return null;
  const c = covers.find((o) => Math.sign(o.x) === Math.sign(m.vx));
  if (!c || coveredShare(c, m.x, m.y, m.size / 2) > 0) return null;
  const ahead = (c.x - m.x) * Math.sign(m.vx);
  const near = Math.hypot(c.x - m.x, c.y - m.y) < REACH.vanish * width;
  if (ahead < 0 || !near) return null;
  // It may leave a little sooner than by its own path, never much.
  const left = width / 2 + m.size / 2 - Math.abs(m.x);
  return left / Math.abs(m.vx) < REACH.lastS ? c : null;
}

/** The cover a creature passing near could duck behind for a moment. */
export function duckBehind(covers: readonly Cover[], m: Mover, width: number): Cover | null {
  if (!m.entered || !(CAN.duck as readonly string[]).includes(m.behaviour)) return null;
  return (
    covers.find(
      (c) =>
        Math.hypot(c.x - m.x, c.y - m.y) < REACH.duck * width &&
        coveredShare(c, m.x, m.y, m.size / 2) === 0,
    ) ?? null
  );
}
