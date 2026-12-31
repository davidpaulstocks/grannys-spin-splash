/** Where the Haunted House's live things are, in the room's own lengths: the window, the portraits' eyes, the wicks and the grate. */

import type { Stage } from '../../diorama/dioramaRules';
import { standing } from '../propSet';
import { BOXES, HALL, PORTRAIT, THINGS_TALL, THINGS_WIDE, WINDOW, type Placed } from './haunted.data';
import { pick, roomOf, wallAt, type P3, type Quad } from './hauntedKit';
import { WICKS } from './hauntedThings';
import { TILT } from './hauntedPortraits';

/** A flat patch on a wall: a point `u` px right and `v` px up from its middle, as the eye sees right. */
export interface Patch {
  readonly at: (u: number, v: number) => P3;
  /** A sitter's own scale: the picture's width in the room. */
  readonly w: number;
}

/** The window's rectangle on the far wall: its middle, half-width, foot and height. */
export function windowOf(s: Stage): {
  readonly half: number;
  readonly foot: number;
  readonly h: number;
  readonly z: number;
} {
  const r = roomOf(s);
  const tall = r.top - r.floor;
  // As painted into the far wall's surround, which keeps the picture's own shape.
  return {
    half: tall * WINDOW.half.tall,
    foot: r.floor + tall * WINDOW.foot,
    h: tall * WINDOW.h,
    z: r.back + 1,
  };
}

/** Every pair of eyes: each eye's middle on its wall, whose they are and how to step from it. */
export function eyesOf(s: Stage): readonly { readonly sitter: number; readonly patch: Patch; readonly r: number }[] {
  const r = roomOf(s);
  const tall = r.top - r.floor;
  const e = PORTRAIT.eyes;
  const out: { sitter: number; patch: Patch; r: number }[] = [];
  const [, , bw, bh] = BOXES.back;
  const span = (tall * bw) / bh;
  PORTRAIT.back.forEach((p, i) => {
    const tilt = -(TILT.back[i] ?? 0);
    const [cx, cy, w, h] = [(p.x - 0.5) * span, r.top - p.y * tall, p.w * span, p.h * tall];
    for (const d of [-1, 1]) {
      const [ex, ey] = [d * e.x * w, e.y * h];
      const [x, y] = [cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt)];
      out.push({ sitter: i, r: e.r * w, patch: { w, at: (u, v) => [x + u, y + v, r.back + 1] } });
    }
  });
  const p = PORTRAIT.bay;
  for (const side of [-1, 1] as const)
    (side < 0 ? HALL.left : HALL.right).forEach((id, i) => {
      // The nearest bay is past the edge of the view.
      if (id !== 'bay_portrait' || i === HALL.left.length - 1) return;
      const mid = r.back + (i + 0.5) * r.bay;
      const [w, h] = [p.w * r.bay, p.h * tall];
      const tilt = -TILT.bay;
      for (const d of [-1, 1]) {
        const [ex, ey] = [d * e.x * w, e.y * h];
        const [u0, y] = [ex * Math.cos(tilt) - ey * Math.sin(tilt), r.top - p.y * tall + ex * Math.sin(tilt) * (tall / r.bay) * 0.7 + ey];
        const at = (u: number, v: number): P3 => [side * (wallAt(r, y + v) - 1), y + v, mid + side * (u0 + u)];
        out.push({ sitter: 2 + i + (side > 0 ? 4 : 0), r: e.r * w, patch: { w, at } });
      }
    });
  return out;
}

/** A square card on a patch, its middle `u`, `v` from the patch's. */
export const onPatch = (p: Patch, u: number, v: number, half: number, up = half): Quad => [
  p.at(u - half, v + up),
  p.at(u + half, v + up),
  p.at(u + half, v - up),
  p.at(u - half, v - up),
];

export interface Wick {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly h: number;
}

const things = (s: Stage): readonly Placed[] => pick(s, { tall: THINGS_TALL, wide: THINGS_WIDE });

/** The candles on the iron stands, and where each stand's light falls on the floor. */
export function wicksOf(s: Stage): {
  readonly wicks: readonly Wick[];
  readonly feet: readonly Wick[];
} {
  const wicks: Wick[] = [];
  const feet: Wick[] = [];
  for (const p of things(s)) {
    if (p.prop !== 'stand') continue;
    const at = standing(s, p);
    const w = (at.h * BOXES.stand[2]) / BOXES.stand[3];
    for (const [dx, top] of WICKS) wicks.push({ x: at.x + dx * w, y: at.y + at.h * (1 - top) - 1, z: at.z + 1, h: at.h * 0.1 });
    feet.push({ x: at.x, y: at.y, z: at.z, h: at.h });
  }
  return { wicks, feet };
}

/** The clock as it stands. */
export function clockOf(s: Stage): ReturnType<typeof standing> {
  return standing(s, things(s).find((p) => p.prop === 'clock') ?? { prop: 'clock', x: 0.4, z: -1.86, h: 0.14 });
}

/** The grate's patch on the right wall: the fire's foot, and how long and tall it may be. */
export function grateOf(s: Stage): {
  readonly at: (u: number, v: number) => P3;
  readonly half: number;
  readonly h: number;
} {
  const r = roomOf(s);
  const mid = r.back + (HALL.right.indexOf('bay_fire') + 0.5) * r.bay;
  return {
    at: (u, v) => [wallAt(r, r.floor + v) - 1, r.floor + v, mid + u],
    half: r.bay * 0.17,
    h: r.top - r.floor,
  };
}
