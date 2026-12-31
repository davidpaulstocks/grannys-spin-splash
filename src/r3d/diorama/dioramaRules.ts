/** Pure rules of the diorama (unit-tested): the raised eye's window, where a flat stands, the fence, a creature's shadow. */

import { floorSize } from '../../scenes/carnival/farvisible/farVisibleRules';
import { DRAMA, stage3dOn } from '../stage/stage3d.data';
import { polish2On } from '../../polish2/polish2';
import { ACTORS, EYE, FENCE, FLOOR, type Place } from './diorama.data';

export interface Stage {
  readonly width: number;
  readonly height: number;
  /** The eye's distance to the play plane. */
  readonly d: number;
  /** The eye's rest height over the plane's middle, and the lawn's height (both up from the middle). */
  readonly eyeY: number;
  readonly floorY: number;
  readonly tall: boolean;
}

/** The furthest the eye may slide sideways, a share of its distance: the fence and the lawn reach this far past the view. */
export const slideReach = (): number => (stage3dOn() ? DRAMA.maxSlideX : EYE.swayX);

/** How far past the view a wall or a floor's far edge at depth `z` must run, a share of the eye's distance, or its end shows as the eye slides: at least `least`, what it was. */
export const pastView = (z: number, least: number): number =>
  polish2On('wall') ? Math.max(least, -z * slideReach() * 1.25) : least;

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** `playY`: the play line, up from the view's middle. */
export function stageFor(width: number, height: number, d: number, playY: number): Stage {
  const tall = height > width;
  return {
    width,
    height,
    d,
    eyeY: height * (tall ? EYE.up.tall : EYE.up.wide),
    floorY: playY - FLOOR.under,
    tall,
  };
}

/** How much one unit at depth `z` (a share of `d`) shows on the play plane. */
export const seenAt = (z: number): number => 1 / (1 - z);

/** What a height `y` at depth share `z` shows at on the play plane, for the eye at rest. */
export function seenY(s: Stage, y: number, z: number): number {
  return s.eyeY + (y - s.eyeY) * seenAt(z);
}

export interface Stand {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Real height. */
  readonly h: number;
}

/** A place as real lengths. */
export function standAt(s: Stage, p: Pick<Place, 'x' | 'z' | 'h' | 'lift'>): Stand {
  const k = seenAt(p.z);
  const h = (p.h * s.height) / k;
  return { x: (p.x * s.width) / 2 / k, y: s.floorY + h * (p.lift ?? 0), z: p.z * s.d, h };
}

export interface Board extends Stand {
  readonly part: (typeof FENCE.parts)[number];
  readonly turn: number;
  readonly lit: number;
  readonly flip: boolean;
}

/** A board's own width to its height (the painted ones are all near this). */
const BOARD = 0.142;

/** Boards from beyond one side of the view to beyond the other. */
export function fenceOf(s: Stage): Board[] {
  const z = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const look = s.tall ? FENCE.tall : FENCE.wide;
  const base = standAt(s, { x: 0, z, h: look.h });
  const step = base.h * BOARD * (1 + look.gap);
  const half = s.width / 2 / seenAt(z) + s.d * slideReach() * Math.max(1.3, -z * 1.05);
  const n = Math.ceil(half / step);
  const out: Board[] = [];
  for (let i = -n; i <= n; i++) {
    const j = i + n;
    const of = <T>(list: readonly T[]): T => list[j % list.length] as T;
    out.push({
      part: of(FENCE.parts),
      x: i * step,
      y: base.y,
      z: base.z,
      h: base.h * of(FENCE.heights),
      turn: of(FENCE.turns),
      lit: of(FENCE.lights),
      flip: j % 3 === 1,
    });
  }
  return out;
}

export interface Slide {
  readonly x: number;
  readonly y: number;
}

/** Where the eye has slid to, asked for by an aim in -1..1 each way with a slow drift under it (shares of `d`). */
export function eyeSlide(ax: number, ay: number, ageS: number): Slide {
  const w = (ageS / EYE.driftS) * Math.PI * 2;
  const mix = (a: number, b: number): number => clamp(a, -1, 1) * (1 - EYE.drift) + b * EYE.drift;
  return {
    x: mix(ax, Math.sin(w)) * EYE.swayX,
    y: mix(-ay, Math.sin(w * 0.63 + 1)) * EYE.swayY,
  };
}

export interface Window {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** The lens for an eye `(ex, ey)` off the plane's middle and `d` from it: the plane's half sizes `hw`, `hh` stay filled exactly. `roll` turns the view. */
export function windowFor(
  ex: number,
  ey: number,
  d: number,
  hw: number,
  hh: number,
  roll: number,
  near: number,
): Window {
  const c = Math.cos(roll);
  const n = Math.sin(roll);
  const ox = -(ex * c + ey * n);
  const oy = -(ey * c - ex * n);
  const k = near / d;
  return { left: (ox - hw) * k, right: (ox + hw) * k, top: (oy + hh) * k, bottom: (oy - hh) * k };
}

export interface Drop {
  readonly halfW: number;
  readonly halfD: number;
  readonly dark: number;
}

/** The shadow under a creature of `size` whose feet are `up` px over the lawn, in a field `tall` px high: tight and dark on the ground, wide and faint above it, none higher up. */
export function dropFor(size: number, up: number, tall: number): Drop {
  const k = clamp(up / (tall * ACTORS.fadeBy), 0, 1);
  const halfW = size * ACTORS.wide * (1 + k * 0.35);
  return { halfW, halfD: halfW * ACTORS.flat * 2, dark: ACTORS.dark * (1 - k) * (1 - k) };
}

/** A creature's size by its height on the stage: `n` 0 at the far top, 1 at the play line. */
export function actorSize(n: number): number {
  const k = clamp(n, 0, 1);
  // As a flat's would: slow far away, quicker as it comes near.
  return floorSize(1 / (1 / ACTORS.far + (1 / ACTORS.near - 1 / ACTORS.far) * k));
}
