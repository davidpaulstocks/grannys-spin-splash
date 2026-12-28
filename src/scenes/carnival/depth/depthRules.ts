/** Pure rules of the depth stage (unit-tested): the deal, the sizes, the shadows, the tumble, the backdrop's slide. */

import { BODY, DEPTH_SHARE, LAYERS, SHADOW, SIZE, TUMBLE } from './depth.data';

export type DepthArm = 'off' | 'on';

export function dealDepth(rng: () => number): DepthArm {
  return rng() < DEPTH_SHARE ? 'on' : 'off';
}

/** The session's arm: the kill switch first, then a forced link, else the deal. */
export function resolveDepthArm(
  killSwitch: boolean,
  forced: string | undefined,
  deal: () => DepthArm,
): DepthArm {
  if (!killSwitch) return 'off';
  return forced === 'on' || forced === 'off' ? forced : deal();
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

export interface Field {
  readonly top: number;
  readonly bottom: number;
}

/** 0 at the top of the field (far), 1 at its bottom line (near). */
export function nearness(y: number, f: Field): number {
  return clamp((y - f.top) / Math.max(1, f.bottom - f.top), 0, 1);
}

/** The size at this height. */
export function sizeAt(y: number, f: Field): number {
  return mix(SIZE.far, SIZE.near, nearness(y, f));
}

export interface BodyLook {
  readonly sx: number;
  readonly sy: number;
  readonly rot: number;
}

/** Stretch along a fall or a jump, a lean into the run, a breath; area is kept, so it is never bigger to look at. */
export function bodyLook(vx: number, vy: number, ageS: number, phase: number): BodyLook {
  const fast = clamp(Math.abs(vy) / BODY.stretchAt, 0, 1) * BODY.stretch;
  const breath = Math.sin((ageS * BODY.breathHz + phase) * Math.PI * 2) * BODY.breath * (1 - fast);
  const sy = 1 + fast + breath;
  return { sx: 1 / sy, sy, rot: clamp(vx / BODY.leanAt, -1, 1) * BODY.lean };
}

/** The width of a hit body `t` seconds into turning: whole, then narrow, then whole again. */
export function tumbleWidth(t: number): number {
  const c = Math.cos(t * TUMBLE.hz * Math.PI * 2);
  return TUMBLE.thinnest + (1 - TUMBLE.thinnest) * c * c;
}

/** How much of the shadow on the wall behind is left at height `y`: the top of the wall is mostly sky. */
export function wallShadowShare(y: number, f: Field): number {
  return mix(SHADOW.skyAlpha, 1, Math.min(1, nearness(y, f) * 2.5));
}

export interface FloorShadow {
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly alpha: number;
}

/** The shadow on the floor under a body of `size` at height `y`: small and faint when it is high up. */
export function floorShadow(y: number, size: number, f: Field): FloorShadow {
  const n = nearness(y, f);
  const width = size * SHADOW.floor.wide * mix(SHADOW.highWide, 1, n);
  return {
    y: Math.max(f.bottom + SHADOW.floorBelow, y + size * 0.5),
    width,
    height: width * SHADOW.floor.tall,
    alpha: SHADOW.floor.alpha * mix(SHADOW.highAlpha, 1, n * n),
  };
}

export interface Lean {
  readonly x: number;
  readonly y: number;
}

/** The lean asked for by an aim at (x, y) in -1..1, with the slow drift under it. */
export function leanFor(ax: number, ay: number, ageS: number): Lean {
  const w = (ageS / LAYERS.driftS) * Math.PI * 2;
  return {
    x: clamp(ax * (1 - LAYERS.drift) + Math.sin(w) * LAYERS.drift, -1, 1),
    y: clamp(ay * (1 - LAYERS.drift) + Math.sin(w * 0.7 + 1) * LAYERS.drift, -1, 1),
  };
}

/** How far the backdrop slides at `v` (0 its top, 1 its bottom) with the wall's foot at `foot`, px. */
export function slideAt(v: number, foot: number, lean: Lean): Lean {
  const { far, mid, near } = LAYERS;
  const [a, b, k] = v <= foot ? [far, mid, v / foot] : [mid, near, (v - foot) / (1 - foot)];
  return { x: mix(a.x, b.x, k) * lean.x, y: mix(a.y, b.y, k) * lean.y };
}

/** How much larger the backdrop is drawn so that no slide shows its edge (`w`, `h`: its own size; `vw`, `vh`: what it must cover). */
export function spareScale(w: number, h: number, vw: number, vh: number): number {
  const reach = (k: 'x' | 'y'): number =>
    2 * Math.max(...[LAYERS.far, LAYERS.mid, LAYERS.near].map((l) => Math.abs(l[k])));
  return Math.max(1, (vw + reach('x')) / Math.max(1, w), (vh + reach('y')) / Math.max(1, h));
}
