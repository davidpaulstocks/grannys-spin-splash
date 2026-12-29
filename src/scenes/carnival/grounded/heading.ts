/** The two calls the stage makes for heading: the turn a body wants, and what it holds itself as (nothing when the module is off, or for what it does not move). */

import { LOW_POWER } from '../../../config';
import type { Actor } from '../../../r3d/creatures/castList';
import type { Pose } from '../../../r3d/creatures/creaturePose';
import { POSE } from '../../../r3d/creatures/creatures.data';
import { hold, stepYaw, wantYaw, type Held } from './headingRules';
import { seam, stateOf } from './groundedState';

const out: Held = { yaw: 0, pitch: 0, roll: 0, rise: 0, deep: 1, swing: 0 };
const MOVERS = ['ground', 'fly', 'hover', 'mixed'];

/** The turn a body wants, or `null` when the module leaves the turn to the stage. `kind` is the model's own turn and rest. */
export function headWant(
  a: Actor,
  v: { vx: number; ageS: number },
  aim: { aimX: number; aimY: number } | null,
  kind: { turn: number; rest: number },
): number | null {
  const t = a.target;
  const s = t && stateOf(t);
  if (!t || !s || !MOVERS.includes(s.cls)) return null;
  const aimPx = aim ? Math.hypot(aim.aimX - a.x, aim.aimY - a.y) : Infinity;
  return wantYaw({
    id: t.def.id,
    turn: kind.turn,
    vx: v.vx,
    turnAt: POSE.turnAt,
    ageS: v.ageS,
    squash: a.squash,
    aimPx,
    rest: kind.rest * (v.vx < 0 ? -1 : 1),
  });
}

export { stepYaw };

/** The pose with heading and gait folded in; `p` itself when this creature is not this module's. */
export function holdPose(
  p: Pose,
  a: Actor,
  l: {
    turn: number;
    vx: number;
    vy: number;
    ageS: number;
    phase: number;
    flungS: number;
    back: number;
    yaw: number;
  },
): Pose {
  const t = a.target;
  if (!seam.on || !t) return p;
  const flung = a.flung;
  const s = flung ? null : stateOf(t);
  if (!flung && (!s || !MOVERS.includes(s.cls))) return p;
  out.yaw = p.yaw;
  out.pitch = p.pitch;
  out.roll = p.roll;
  out.rise = p.rise;
  out.deep = p.deep;
  out.swing = p.swing;
  hold(out, {
    cls: s ? s.cls : 'ground',
    id: t.def.id,
    vx: l.vx,
    vy: l.vy,
    ageS: l.ageS,
    phase: l.phase,
    turning: l.turn,
    stride: s ? s.stride : 0,
    walking: !!s && s.walking,
    hop: s ? s.hop : 0,
    squash: a.squash,
    flungS: flung ? l.flungS : 0,
    back: l.back,
    cheap: LOW_POWER,
  });
  return out;
}
