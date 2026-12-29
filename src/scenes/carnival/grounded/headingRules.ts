/** Which way a body faces, how it holds itself while it goes, and how it tumbles when hit (pure, unit-tested; every number is in `HEAD`). */

import { HEAD, SIDEWAYS, type MotionClass } from './grounded.data';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const TAU = Math.PI * 2;

/** The turn a body wants: round to its travel at speed, to the camera when it is new, still, hit or near the aim. */
export function wantYaw(i: {
  readonly id: string;
  readonly turn: number;
  readonly vx: number;
  readonly turnAt: number;
  readonly ageS: number;
  readonly squash: number;
  readonly aimPx: number;
  readonly rest: number;
}): number {
  const reach = SIDEWAYS.includes(i.id)
    ? HEAD.sideways
    : clamp(Math.max(i.turn, HEAD.least) * 1.4, HEAD.least, HEAD.most);
  const going = clamp(i.vx / i.turnAt, -1, 1);
  const camera =
    i.ageS < HEAD.spawnS || i.squash > HEAD.hitFresh || i.aimPx < HEAD.noticePx ? 1 : 0;
  const k = camera ? 0.15 : 1;
  return Math.abs(going) < 0.08 ? i.rest * (camera ? 0.2 : 1) : going * reach * k;
}

/** One step of the turn: eased, but never faster than `HEAD.rate`, so a reversal is an arc through the camera. */
export function stepYaw(yaw: number, want: number, dt: number, ease: number): number {
  const d = (want - yaw) * ease;
  const cap = HEAD.rate * dt;
  return yaw + clamp(d, -cap, cap);
}

export interface Held {
  yaw: number;
  pitch: number;
  roll: number;
  rise: number;
  deep: number;
  swing: number;
}

export interface HoldIn {
  readonly cls: MotionClass;
  readonly id: string;
  readonly vx: number;
  readonly vy: number;
  readonly ageS: number;
  readonly phase: number;
  /** What is left to turn (want less yaw), radians. */
  readonly turning: number;
  readonly stride: number;
  readonly walking: boolean;
  readonly hop: number;
  readonly squash: number;
  readonly flungS: number;
  /** 0 before the bushes, 1 behind them, eased. */
  readonly back: number;
  readonly cheap: boolean;
}

/** Folds the heading and the gait into the pose the model's own rules gave (`out` is reused: nothing is made). */
export function hold(out: Held, i: HoldIn): Held {
  if (i.flungS > 0) {
    const dir = i.vx < 0 ? -1 : 1;
    const t = i.flungS;
    out.yaw = dir * t * HEAD.tumble.yaw;
    out.pitch = -t * HEAD.tumble.pitch;
    out.roll = dir * t * HEAD.tumble.roll;
    out.rise = 0;
    out.deep = 1;
    return out;
  }
  const w = TAU;
  const bank = clamp(
    -i.turning * (i.cls === 'fly' ? HEAD.bankFly : HEAD.bankGround),
    -HEAD.bankMax,
    HEAD.bankMax,
  );
  out.roll += bank;
  out.rise += i.squash * HEAD.pop;
  if (i.cls === 'ground' || i.cls === 'mixed') {
    if (i.walking && i.cls === 'ground') {
      const step = Math.PI * i.stride;
      out.swing = Math.sin(step) * HEAD.legs * clamp(Math.abs(i.vx) / 90, 0.4, 1);
      if (!i.cheap) {
        out.yaw += Math.cos(step) * HEAD.sway;
        out.pitch += Math.abs(Math.cos(step)) * HEAD.nod;
      }
    }
    if (i.hop > 2) out.pitch += clamp(i.vy / HEAD.climbAt, -1, 1) * HEAD.hopNose;
  } else if (i.cls === 'fly') {
    out.swing = Math.sin((i.ageS * 4.2 + i.phase) * w) * HEAD.flap;
    out.pitch += clamp(i.vy / HEAD.climbAt, -1, 1) * HEAD.climb;
  } else if (i.cls === 'hover' && !i.cheap) {
    out.yaw += Math.sin((i.ageS * HEAD.spinHz + i.phase) * w) * HEAD.spin;
  }
  if (!i.cheap && i.back > 0.02 && i.back < 0.98) {
    out.yaw +=
      Math.sin((i.ageS * HEAD.peekHz + i.phase) * w) * HEAD.peek * 4 * i.back * (1 - i.back);
  }
  return out;
}
