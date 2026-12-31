/** The duel's lunge as poses of his body (pure, unit-tested): he rises and swells, dives onto Granny, or reels away when he is hit in time. */

import type { Pt } from '../../ammo/ammo.types';
import { HEAD_SHARE, type BodyPose, type BossStage } from './bossMoveRules';

/** Lengths px, turns radians, times ms. */
export const LUNGE_BODY = {
  charge: { risePx: 60, grow: 0.12, shake: 0.07, shakeMs: 220, crouch: 0.12, crouchBy: 0.35 },
  /** He keeps moving while he winds up (the later stages): how far either side, and how long there and back. */
  sway: { px: 80, periodMs: 1500 },
  /** He comes this share of the way across to her, and stops this far over her hands. */
  dive: { across: 0.9, overPx: 80, grow: 0.3, stretch: 0.14 },
  reel: { risePx: 80, backPx: 60, rock: 0.55, rocks: 3, squash: 0.24 },
} as const;

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const unit = (k: number): number => clamp(k, 0, 1);

/** Kept inside the stage: his head under the bar, his middle between the sides. */
function inside(p: BodyPose, s: BossStage): BodyPose {
  const top = s.headTop + HEAD_SHARE * s.size * p.scale;
  const half = (s.size * p.scale) / 2;
  const mid = (s.left + s.right) / 2;
  return {
    ...p,
    x: clamp(p.x, Math.min(mid, s.left + half), Math.max(mid, s.right - half)),
    y: Math.max(top, p.y),
  };
}

/** `k` of the way through the wind-up, `ageMs` into it: a crouch, then up and bigger, trembling harder as the blow nears. */
export function chargePose(
  k: number,
  ageMs: number,
  from: Pt,
  moves: boolean,
  s: BossStage,
): BodyPose {
  const c = LUNGE_BODY.charge;
  const u = unit(k);
  const up = unit((u - c.crouchBy / 2) / (1 - c.crouchBy / 2));
  const { px, periodMs } = LUNGE_BODY.sway;
  return inside(
    {
      x: from.x + (moves ? px * Math.sin((ageMs / periodMs) * TAU) : 0),
      y: from.y - c.risePx * up,
      scale: 1 + c.grow * u,
      rot: c.shake * u * Math.sin((ageMs / c.shakeMs) * TAU),
      squash: u < c.crouchBy ? c.crouch * Math.sin((u / c.crouchBy) * Math.PI) : 0,
    },
    s,
  );
}

/** `k` of the way down onto her hands at `to`, from the pose his wind-up left him in: slow, then all at once. */
export function divePose(k: number, from: BodyPose, to: Pt): BodyPose {
  const d = LUNGE_BODY.dive;
  const u = unit(k);
  const e = u * u;
  return {
    x: lerp(from.x, to.x, e * d.across),
    y: lerp(from.y, to.y - d.overPx, e),
    scale: lerp(from.scale, 1 + d.grow, e),
    rot: from.rot * (1 - u),
    squash: -d.stretch * Math.sin(u * Math.PI),
  };
}

/** `k` of the way through reeling from a hit, knocked toward `dir` (1: right) and rocking. */
export function reelPose(k: number, from: BodyPose, dir: number, s: BossStage): BodyPose {
  const r = LUNGE_BODY.reel;
  const u = unit(k);
  const out = 1 - (1 - u) ** 2;
  return inside(
    {
      x: from.x + dir * r.backPx * out,
      y: from.y - r.risePx * Math.sin(u * Math.PI),
      scale: lerp(from.scale, 1, out),
      rot: dir * r.rock * (1 - u) * Math.sin(u * Math.PI * r.rocks),
      squash: r.squash * (1 - u),
    },
    s,
  );
}
