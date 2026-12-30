/** How a modelled creature holds itself this frame (pure, unit-tested): which way it faces, how it bobs, rocks from a hit and tumbles away. */

import { joltRoll } from './bossLook';
import type { CreatureKind, Face } from './cast.data';
import { POSE, SLOT, SLOT_FAR } from './creatures.data';

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export interface PoseIn {
  /** Smoothed speed, px/s, y down. */
  readonly vx: number;
  readonly vy: number;
  readonly ageS: number;
  /** 0 to 1, its own: a crowd is never in step. */
  readonly phase: number;
  /** From the creature to the aim, px, y down (null: nobody is aiming). */
  readonly aim: { readonly x: number; readonly y: number } | null;
  /** 0 to 1, falling: how fresh the last hit is. */
  readonly squash: number;
  /** Seconds since it was sent flying (0: it has not been). */
  readonly flungS: number;
  /** The crowd's mood and the species' idle (V3 life). */
  readonly extra?: {
    readonly yaw: number;
    readonly pitch: number;
    readonly roll: number;
    readonly rise: number;
    readonly swing: number;
  };
}

export interface Pose {
  /** Turn to its left or right, nod (positive looks down) and lean, radians. */
  readonly yaw: number;
  readonly pitch: number;
  readonly roll: number;
  /** Up by this share of its size. */
  readonly rise: number;
  /** Deeper by this. */
  readonly deep: number;
  /** Where its limbs are in their swing: -1 to 1, wilder in flight. */
  readonly swing: number;
}

/** The way a body wants to face: its travel, or its rest turn when it is still, and a look toward the aim. */
export function yawFor(kind: CreatureKind, p: PoseIn): number {
  const side = p.phase < 0.5 ? -1 : 1;
  const going = clamp(p.vx / POSE.turnAt, -1, 1);
  const k = clamp(Math.abs(p.vx) / POSE.still, 0, 1);
  const own = kind.turn * going * k + kind.rest * side * (1 - Math.abs(going) * k);
  return own + (p.aim ? POSE.aimYaw * clamp(p.aim.x / POSE.aimAt, -1, 1) : 0);
}

/** `yaw` is the eased turn (see `yawFor`). */
export function poseFor(kind: CreatureKind, p: PoseIn, yaw: number, face: Face = 'ok'): Pose {
  const w = Math.PI * 2;
  const own = kind.poses?.[face] ?? {};
  const quick = own.quick ?? 1;
  if (p.flungS > 0) {
    const side = p.vx < 0 ? 1 : -1;
    return {
      yaw: yaw + side * p.flungS * POSE.tumble * 0.35,
      pitch: -p.flungS * POSE.tumble,
      roll: 0,
      rise: 0,
      deep: 1,
      swing: Math.sin(p.flungS * POSE.flailHz * w) * POSE.flail,
    };
  }
  const beat = (p.ageS * kind.hz * quick + p.phase) * w;
  const slow = (p.ageS * Math.min(kind.hz, 1.5) + p.phase) * w;
  const idle = kind.idle ?? { nod: POSE.nod, sway: POSE.sway, rise: POSE.rise };
  const look = p.aim ? POSE.aimPitch * clamp(p.aim.y / POSE.aimAt, -1, 1) : 0;
  const hurry = 1 + POSE.hurry * clamp(Math.hypot(p.vx, p.vy) / 260, 0, 1);
  const x = p.extra;
  return {
    yaw: yaw + (x?.yaw ?? 0) + (kind.spin ? (p.ageS * kind.spin + p.phase * w) % w : 0),
    pitch:
      (x?.pitch ?? 0) +
      (own.pitch ?? 0) +
      look +
      Math.sin(slow) * idle.nod -
      p.squash * POSE.hitPitch,
    roll:
      (x?.roll ?? 0) +
      (own.roll ?? 0) +
      Math.sin(slow * 0.5 + 1) * idle.sway +
      (kind.jolt ? joltRoll(p.squash, p.ageS, kind.jolt.hz, kind.jolt.roll) : 0),
    rise: Math.abs(Math.sin(slow * 0.5)) * idle.rise + (x?.rise ?? 0),
    deep: 1 + p.squash * POSE.hitDeep,
    swing: (x?.swing ?? 0) + (own.raise ?? 0) + Math.sin(beat) * hurry * (1 + p.squash),
  };
}

/**
 * Depth slots: each thing in the line stands in its own stretch of depth, front first, and is scaled
 * about the eye so that it shows in exactly the same place at the same size (`k`). Nothing cuts into
 * its neighbour, however they crowd. `sizes` px; null is a flat cover.
 */
export function slotsFor(
  sizes: readonly number[],
  eyeZ: number,
): readonly { z: number; k: number }[] {
  let z = 0;
  const line = sizes.map((size) => {
    // Half its depth before it and half behind, both as large as the scaling makes them.
    const half = (size * SLOT) / 2;
    const at = (z - half) / (1 - half / eyeZ);
    const k = (eyeZ - at) / eyeZ;
    z = at - half * k;
    return { z: at, k };
  });
  // A long line is drawn up toward the eye as one: it still shows the same, and its last stays inside the lens.
  const last = line.at(-1)?.k ?? 1;
  const c = Math.min(1, SLOT_FAR / last);
  return line.map((s) => ({ z: eyeZ - c * (eyeZ - s.z), k: c * s.k }));
}
