/** How a skeleton's body is held and thrown on the stage, on top of its clips (pure, unit-tested; every number is `DRAMA`): it arrives out of the depth, turns with a lean and a squat, faces the camera to attack, rocks from a hit and tumbles whole turns when flung. */

import { DRAMA } from './rigArt.data';
import type { ClipName } from './rigged.data';

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export interface PoseIn {
  /** The heading the stage wants (radians) and what is left to turn. */
  readonly yaw: number;
  readonly turning: number;
  readonly pitch: number;
  readonly roll: number;
  readonly clip: ClipName;
  /** Seconds the clip has played, and the body's age. */
  readonly clipS: number;
  readonly ageS: number;
  readonly flungS: number;
  /** 0 to 1, falling: how fresh the last hit is. */
  readonly squash: number;
  /** 1 or -1: the way it goes, and whether it leaps (its gait is a hop). */
  readonly dir: number;
  readonly hops: boolean;
  /** 0 to 1 through the clip's loop (a hop's phase). */
  readonly phase: number;
  /** Where it is in the wind-up (0 to 1) when it is attacking, else 0. */
  readonly wind: number;
}

export interface PoseOut {
  yaw: number;
  pitch: number;
  roll: number;
  /** Multipliers of its width, height and depth. */
  sx: number;
  sy: number;
  sz: number;
}

/** A back-out ease: 0 to 1 with a little overshoot. */
export function backOut(t: number, s: number): number {
  const u = clamp(t, 0, 1) - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

/** Fills `o` (reused) with the pose of a body this frame. */
export function rigPose(i: PoseIn, o: PoseOut): PoseOut {
  const D = DRAMA;
  o.yaw = i.yaw;
  o.pitch = i.pitch;
  o.roll = i.roll;
  o.sx = o.sy = o.sz = 1;
  if (i.flungS > 0) {
    // Whole turns, head over heels, round and rolling, and growing as it comes at the eye.
    const t = i.flungS;
    o.pitch = -t * D.tumble.pitch * TAU * i.dir;
    o.yaw = i.yaw + t * D.tumble.yaw * TAU * i.dir;
    o.roll = i.roll + t * D.tumble.roll * TAU * -i.dir;
    const g = 1 + D.tumble.grow * clamp(t / 0.9, 0, 1);
    o.sx = o.sy = o.sz = g;
    return o;
  }
  // Out of the depth: small and far, it swells to its size with a little overshoot and comes round from the camera.
  if (i.ageS < D.arrive.s) {
    const k = backOut(i.ageS / D.arrive.s, D.arrive.overshoot);
    const g = D.arrive.from + (1 - D.arrive.from) * k;
    o.sx = o.sy = o.sz = g;
    o.yaw *= clamp(i.ageS / D.arrive.s, 0, 1);
  }
  // A turn: lean into it, dip the nose and squat before it comes round.
  const t = Math.abs(i.turning);
  if (t > 0.02) {
    o.roll += clamp(-i.turning * D.turn.bank, -D.turn.bankMax, D.turn.bankMax);
    o.pitch += D.turn.dip * clamp(t, 0, 1);
    o.sy *= 1 - D.turn.squat * clamp(t, 0, 1);
    o.sx *= 1 + D.turn.squat * 0.6 * clamp(t, 0, 1);
  }
  if (i.clip === 'attack') {
    // Faces the camera and swells at it, nodding in over the throw.
    const w = Math.sin(clamp(i.wind, 0, 1) * Math.PI);
    o.yaw *= 1 - clamp(i.clipS * D.attack.faceRate * 0.2, 0, 1);
    o.pitch += D.attack.lean * w;
    const g = 1 + D.attack.swell * w;
    o.sx *= g;
    o.sy *= g;
    o.sz *= g;
  } else if (i.clip === 'hit') {
    const w = clamp(i.squash, 0, 1);
    o.roll += D.hit.rock * w * Math.sin(i.clipS * 38) * i.dir;
    const g = 1 + D.hit.swell * w;
    o.sx *= g;
    o.sy *= g;
    o.sz *= g;
  } else if (i.clip === 'dizzy') {
    o.roll += Math.sin(i.clipS * D.dizzy.hz * TAU) * D.dizzy.sway;
    o.yaw += Math.cos(i.clipS * D.dizzy.hz * TAU * 0.5) * D.dizzy.sway;
  }
  if (i.hops && (i.clip === 'walk' || i.clip === 'run')) {
    // In the air it is long and thin, on the ground wide and low.
    const air = Math.sin(i.phase * TAU);
    const k = air > 0 ? D.hop.stretch * air : D.hop.squash * air;
    o.sy *= 1 + k;
    o.sx *= 1 - k * 0.8;
  }
  return o;
}
