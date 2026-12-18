/**
 * Where the newer kinds of motion put an instrument (pure, unit-tested): a toss (up an arc, a hang
 * at the peak, back down into its slot), a ricochet (bouncing off the walls of a small box), a
 * pendulum (swinging on a rope) and a figure-8. Called by motionRules.ts.
 */

import {
  FINGER_TOSS_HANG_MS,
  LOOP_PERIOD_S,
  PENDULUM_ROPE_PX,
  RICOCHET_PHASE_Y,
  RICOCHET_RATE_Y,
  TOSS_HANG_BOB_PX,
  TOSS_HANG_MS,
  TOSS_MIN_RISE_MS,
  TOSS_REST_MS,
  TOSS_SPEED_FACTOR,
} from './kinds.data';
import type { SeatMotion } from './motion.types';

const MS = 1000;

/** The kinds that loop in radians at a steady rate (with the slide, bob and orbit). */
export type LoopKind = 'ricochet' | 'zigzag' | 'pendulum';

/** Seconds a loop kind takes at base pace. */
export function loopPeriodS(kind: LoopKind): number {
  return LOOP_PERIOD_S[kind];
}

/** A triangle wave of `p` radians (between -1 and 1): the straight runs and sharp bounces of a ricochet. */
export function triangle(p: number): number {
  return (2 / Math.PI) * Math.asin(Math.sin(p));
}

/** How far a pendulum on a rope of `PENDULUM_ROPE_PX` rises when it is `dx` to one side of its bottom. */
export function pendulumRise(dx: number): number {
  const reach = Math.min(Math.abs(dx), PENDULUM_ROPE_PX - 1);
  return PENDULUM_ROPE_PX - Math.sqrt(PENDULUM_ROPE_PX ** 2 - reach ** 2);
}

/** The offset of a looping kind at radian `phase` (a pendulum's bottom is its home). */
export function loopOffset(m: SeatMotion, phase: number): { dx: number; dy: number } {
  switch (m.kind) {
    case 'ricochet':
      return {
        dx: m.rx * triangle(phase),
        dy: m.ry * triangle(phase * RICOCHET_RATE_Y + RICOCHET_PHASE_Y),
      };
    case 'zigzag':
      return { dx: m.rx * Math.sin(phase), dy: m.ry * Math.sin(phase * 2) };
    default: {
      const dx = m.rx * Math.sin(phase);
      return { dx, dy: -pendulumRise(dx) };
    }
  }
}

/** The stages of a toss. */
export type TossStage = 'rest' | 'rise' | 'hang' | 'fall';

/** How long each stage lasts, ms. */
export interface TossTimes {
  readonly rise: number;
  readonly hang: number;
  readonly fall: number;
  readonly rest: number;
  readonly cycle: number;
}

/** The stages' lengths for a toss of height `m.ry`: never so quick that it outruns `speed` (px a second) by more than the toss factor. */
export function tossTimes(m: SeatMotion, finger: boolean, speed: number): TossTimes {
  const rise = Math.max(
    TOSS_MIN_RISE_MS,
    ((2 * m.ry) / Math.max(1, speed * TOSS_SPEED_FACTOR)) * MS,
  );
  const hang = finger ? FINGER_TOSS_HANG_MS : TOSS_HANG_MS;
  return { rise, hang, fall: rise, rest: TOSS_REST_MS, cycle: rise * 2 + hang + TOSS_REST_MS };
}

/** Where a toss is at clock `ms`: its stage and how far up (px, 0 at home). */
export function tossAt(
  m: SeatMotion,
  ms: number,
  finger: boolean,
  speed: number,
): { readonly stage: TossStage; readonly up: number } {
  const t = tossTimes(m, finger, speed);
  const u = ((ms % t.cycle) + t.cycle) % t.cycle;
  if (u < t.rest) return { stage: 'rest', up: 0 };
  const a = u - t.rest;
  if (a < t.rise) {
    const k = a / t.rise;
    return { stage: 'rise', up: m.ry * (1 - (1 - k) ** 2) };
  }
  const b = a - t.rise;
  if (b < t.hang) {
    const bob = Math.sin((b / t.hang) * Math.PI) * TOSS_HANG_BOB_PX;
    return { stage: 'hang', up: m.ry + bob };
  }
  const k = (b - t.hang) / t.fall;
  return { stage: 'fall', up: m.ry * (1 - k * k) };
}
