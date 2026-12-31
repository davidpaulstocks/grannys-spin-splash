/** The gold thing's way there and back (pure, unit-tested; package D1). */

import type { FlightSpec, Pt } from '../ammo/ammo.types';
import { flightAt, releaseCeiling, type StageBox } from '../ammo/ammoRules';
import { FLY_BACK, GOLD, GOLD_DIVE_S } from './return.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** Seconds from his hand to her hands. */
export const wholeS = (f: FlightSpec): number => f.warnS + f.diveS;

/**
 * One gold flight from his hand to `hands` in exactly `ms`: a straight line that nothing bends, so its
 * landing can be read from the moment it leaves.
 */
export function goldFlight(hand: Pt, hands: Pt, ms: number, box: StageBox): FlightSpec {
  const total = Math.max(0.05, ms / 1000);
  const diveS = Math.min(GOLD_DIVE_S, total / 2);
  const from = { x: hand.x, y: Math.min(hand.y, releaseCeiling(box)) };
  const k = clamp01((box.lineY - from.y) / Math.max(1, hands.y - from.y));
  const entry = { x: lerp(from.x, hands.x, k), y: box.lineY };
  return {
    from,
    via: { x: (from.x + entry.x) / 2, y: (from.y + entry.y) / 2 },
    entry,
    to: hands,
    warnS: total - diveS,
    diveS,
    aimed: true,
    reachPx: 0,
    side: 1,
    seed: 0,
  };
}

/** Where it will be `inS` s from `t`, never past its landing. */
export function goldAfter(f: FlightSpec, t: number, inS: number): Pt {
  const p = flightAt(f, 'straight', Math.min(wholeS(f) - 0.001, t + Math.max(0, inS)));
  return { x: p.x, y: p.y };
}

/** Where to throw from `origin` so a bomb that takes `secondsTo(dist)` meets it. */
export function meetGold(
  f: FlightSpec,
  t: number,
  origin: Pt,
  secondsTo: (dist: number) => number,
): Pt {
  // It comes and the bomb goes, so the meeting is found by closing in on it from both ends.
  let lo = 0;
  let hi = Math.max(0, wholeS(f) - t);
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    const p = goldAfter(f, t, mid);
    if (secondsTo(Math.hypot(p.x - origin.x, p.y - origin.y)) > mid) lo = mid;
    else hi = mid;
  }
  return goldAfter(f, t, hi);
}

/** The rim's beat with `leftMs` of `warnMs` to go: faster as it nears. `phase` counts beats and is carried on. */
export function rimBeat(
  phase: number,
  leftMs: number,
  warnMs: number,
  dt: number,
): { phase: number; scale: number; alpha: number } {
  const near = 1 - clamp01(leftMs / Math.max(1, warnMs));
  const next = phase + lerp(GOLD.pulseHz[0], GOLD.pulseHz[1], near * near) * dt;
  const up = 0.5 - 0.5 * Math.cos(next * Math.PI * 2);
  return { phase: next, scale: 1 + GOLD.swell * up, alpha: lerp(GOLD.alpha[0], GOLD.alpha[1], up) };
}

/** How flat it is `ms` after the hit, 1 (squashed on the bomb) to 0. */
export const squashAt = (ms: number): number => (1 - clamp01(ms / FLY_BACK.squash.ms)) ** 2;

/**
 * Where it is `k` (0 to 1) of the way back: along the path it came by, bent at the end onto his face
 * where that is now. `t` is how long it had flown when it was hit.
 */
export function backAt(f: FlightSpec, t: number, k: number, face: Pt): Pt {
  const q = Math.pow(clamp01(k), FLY_BACK.easePower);
  // Even steps along the way, not along the clock: its charge at her hands was much the fastest part.
  const hit = goldAfter(f, t, 0);
  const span = hit.y - f.from.y;
  const y = hit.y - span * q;
  const x = lerp(hit.x, f.from.x, q);
  return { x: x + (face.x - f.from.x) * q * q, y: y + (face.y - f.from.y) * q * q };
}
