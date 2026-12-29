/** What grounded creatures remember from frame to frame, and the seam the target's height and the stage's look read (nothing here when it is off). */

import type { CarnivalTarget } from '../CarnivalTarget';
import type { Lawn } from '../depthfire/depthFireRules';
import {
  classOf,
  groundedAt,
  halfFeet,
  kicksDust,
  landed,
  putOnLawn,
  stepPhase,
  type Grounded,
} from './groundedRules';
import type { MotionClass } from './grounded.data';

/** Set by `attachGrounded`: the lawn and the lanes of the scene being played (`on` false: nothing changes). */
export const seam: {
  on: boolean;
  lawn: (() => Lawn | null) | null;
  lanes: (() => { top: number; bottom: number } | null) | null;
} = { on: false, lawn: null, lanes: null };

export interface GroundState {
  cls: MotionClass;
  lawns: boolean;
  stride: number;
  /** ms since a foot came down, and since a landing. */
  footMs: number;
  landMs: number;
  hop: number;
  row: number;
  feet: number;
  steps: number;
  walking: boolean;
}

/** Kinds that sit where they are put: singers, blockers and giants. */
const SITS: readonly string[] = ['singer', 'blocker', 'giant'];

/** The picture's height against its longest side. */
export const tallOf = (t: CarnivalTarget): number =>
  t.image.height / Math.max(1, t.image.width, t.image.height);

const states = new WeakMap<CarnivalTarget, GroundState>();

/** What a live creature is to this module; null when it is none of its business (a villain, one flung or dying, or the module is off). */
export function stateOf(t: CarnivalTarget): GroundState | null {
  if (!seam.on || t.isBoss || t.state !== 'live') return null;
  let s = states.get(t);
  if (!s) {
    const cls = SITS.includes(t.def.kind) ? 'still' : classOf(t.def.id, t.def.behaviour);
    s = {
      cls,
      lawns: putOnLawn(cls, t.def.behaviour),
      stride: 0,
      footMs: 1e6,
      landMs: 1e6,
      hop: 0,
      row: 0,
      feet: 0,
      steps: 0,
      walking: false,
    };
    states.set(t, s);
  }
  return s;
}

/** Where a ground creature's path is on the lawn now. */
export function groundOf(t: CarnivalTarget, s: GroundState): Grounded | null {
  const lawn = seam.lawn?.();
  const lanes = seam.lanes?.();
  if (!s.lawns || !lawn || !lanes) return null;
  return groundedAt({
    behaviour: t.def.behaviour,
    id: t.id,
    size: t.size,
    tall: tallOf(t),
    my: t.m.y,
    cy: t.m.cy,
    lawn,
    top: lanes.top,
    bottom: lanes.bottom,
  });
}

/** How far the drawn creature is from where its motion has it, px: the one line `CarnivalTarget.y` adds. */
export function groundDy(t: CarnivalTarget): number {
  const s = stateOf(t);
  if (!s?.lawns) return 0;
  const g = groundOf(t, s);
  return g ? g.y - t.m.y : 0;
}

export interface Event {
  /** 'foot': a foot came down; 'land': a hop came down. */
  readonly kind: 'foot' | 'land';
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly dir: number;
  readonly dust: boolean;
}

/** Advances every creature one frame (`dtS` s) and says what touched the ground. */
export function stepAll(list: readonly CarnivalTarget[], dtS: number): Event[] {
  const out: Event[] = [];
  for (const t of list) {
    if (!t.alive) continue;
    const s = stateOf(t);
    if (!s) continue;
    s.footMs += dtS * 1000;
    s.landMs += dtS * 1000;
    const g = groundOf(t, s);
    const wasHop = s.hop;
    s.hop = g?.hop ?? 0;
    s.row = g?.row ?? 0;
    const speed = Math.abs(t.m.vx);
    s.walking = s.cls === 'ground' && t.def.behaviour !== 'bounce' && speed > 18;
    const dir = t.m.vx < 0 ? -1 : 1;
    if (g) s.feet = t.y + halfFeet(t.size, g.row, tallOf(t));
    const base = { x: t.x, y: s.feet, size: t.size, dir };
    if (t.def.behaviour === 'bounce' && s.cls === 'ground' && landed(wasHop, s.hop)) {
      s.landMs = 0;
      out.push({ kind: 'land', ...base, dust: true });
    }
    if (s.walking) {
      const r = stepPhase(s.stride, speed, dtS, t.size, t.def.id);
      s.stride = r.phase;
      if (r.foot) {
        s.footMs = 0;
        s.steps++;
        out.push({ kind: 'foot', ...base, dust: kicksDust(s.steps, speed) });
      }
    }
  }
  return out;
}
