/** What the stage remembers of each creature from frame to frame: how it has been moving, which way it is turned, how long it has been in flight. */

import type { CreatureKind } from './cast.data';
import type { Actor } from './castList';
import { yawFor, type PoseIn } from './creaturePose';
import { headWant, stepYaw } from '../../scenes/carnival/grounded/heading';
import { POSE } from './creatures.data';
import { crowd, lifeOn, probe, styleOf } from './lifeStage';
import { blankExtra, idleExtra, recoverExtra, type Extra } from './lifeMood';
import { MOOD } from './lifeMood.data';

let nextId = 0;

export interface Life {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ageS: number;
  yaw: number;
  /** What is left to turn, radians (banking leans into it). */
  turn: number;
  flungS: number;
  /** 0 before the bushes, 1 behind them, eased. */
  back: number;
  /** 0 to 1, its own: a crowd is never in step. */
  phase: number;
  /** What the crowd's mood, its species' idle and the settle after a hit add to its pose. */
  extra: Extra;
  id: number;
  hitS: number;
  lastSquash: number;
}

export interface Seen {
  readonly x: number;
  readonly y: number;
  readonly squash: number;
  readonly flung: boolean;
  readonly behind: boolean;
}

export interface Aim {
  readonly aimX: number;
  readonly aimY: number;
}

const FOLLOW_MS = 110;

export function poseIn(s: Seen, l: Life, aim: Aim | null): PoseIn {
  return {
    vx: l.vx,
    vy: l.vy,
    ageS: l.ageS,
    phase: l.phase,
    aim: aim ? { x: aim.aimX - s.x, y: aim.aimY - s.y } : null,
    squash: s.squash,
    flungS: l.flungS,
    extra: l.extra,
  };
}

export function newLife(s: Seen, phase: number): Life {
  const back = s.behind ? 1 : 0;
  return {
    x: s.x,
    y: s.y,
    vx: 0,
    vy: 0,
    ageS: 0,
    yaw: Number.NaN,
    turn: 0,
    flungS: 0,
    back,
    phase,
    extra: blankExtra(),
    id: nextId++,
    hitS: 99,
    lastSquash: 0,
  };
}

/** One frame on. `kind` is null for a picture with no model: it has no way to face. */
export function live(l: Life, s: Seen, kind: CreatureKind | null, aim: Aim | null, dt: number) {
  if (dt > 0) {
    const k = 1 - Math.exp((-dt * 1000) / FOLLOW_MS);
    const ease = 1 - Math.exp((-dt * 1000) / POSE.easeMs);
    l.vx += ((s.x - l.x) / dt - l.vx) * k;
    l.vy += ((s.y - l.y) / dt - l.vy) * k;
    l.ageS += dt;
    l.back += ((s.behind ? 1 : 0) - l.back) * ease;
    if (s.flung) l.flungS += dt;
    else if (kind) {
      const own = 'img' in s ? headWant(s as Actor, l, aim, kind) : null;
      const want = own ?? yawFor(kind, poseIn(s, l, aim));
      l.yaw = Number.isNaN(l.yaw)
        ? want
        : own === null
          ? l.yaw + (want - l.yaw) * ease
          : stepYaw(l.yaw, want, dt, ease);
      l.turn = want - l.yaw;
    }
  }
  if (lifeOn && dt > 0) mood(l, s, kind, dt);
  if (dt > 0 && kind && !s.flung) probe.sample(l.id, [l.yaw + l.extra.yaw, l.extra.pitch, l.extra.roll, s.x, s.y]);
  if (Number.isNaN(l.yaw)) l.yaw = 0;
  l.x = s.x;
  l.y = s.y;
}

/** The crowd's mood, the species' idle and the settle after a hit, into `l.extra`. */
function mood(l: Life, s: Seen, kind: CreatureKind | null, dt: number): void {
  const e = crowd.react(s.x, l.phase, l.extra);
  if (s.flung || !kind) return;
  l.hitS = s.squash - l.lastSquash > MOOD.hitRise ? 0 : l.hitS + dt;
  l.lastSquash = s.squash;
  const still = 1 - Math.min(1, Math.hypot(l.vx, l.vy) / 90);
  idleExtra(styleOf(kind), l.ageS, l.phase, still, e);
  recoverExtra(l.hitS, l.vx < 0 ? -1 : 1, e);
}
