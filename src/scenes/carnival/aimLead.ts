/**
 * Where a moving target will be when a water bomb reaches it (no Phaser, unit-tested). The aim assist
 * snaps onto this point, so a falling or bouncing creature is hit on its body, not by a bomb that lands
 * where it was (the owner: "it snaps above it some way"). The lead is the target's own motion run
 * forward for the bomb's flight time, so it never leads further than the flight warrants.
 */

import { stepMotion, type Bounds, type Motion } from './behaviours';
import { CALM_FLIGHT } from './calm/calm.data';
import { pick } from './calm/calmRules';
import { BOLT_SPEED } from './carnival.data';
import { isPosted } from './launchers/payloads/creatureHold';
import type { BehaviourId } from './targets.data';

/** No lead beyond this flight, s (a bomb to the far corner takes well under it). */
export const LEAD_MAX_S = 0.6;
/**
 * With the `pay` arm on a shot's flight comes from its payload (launchers/flight/): a mega lobs for
 * 0.85 s and a roller rolls on after it lands, so the lead may run this far ahead, s.
 */
export const LEAD_MAX_PAY_S = 1.3;
/** The prediction's step, s. */
const LEAD_STEP_S = 1 / 30;
/** How fast a knock wears off, per s (as `CarnivalTarget.update`). */
const KNOCK_DECAY = 7;
/** Rounds of "fly there, see where it is by then": three settle within a few px. */
const LEAD_PASSES = 3;

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** What the lead needs of a target. */
export interface Leadable {
  readonly x: number;
  readonly y: number;
  readonly m: Motion;
  readonly size: number;
  readonly speedScale: number;
  readonly isBoss: boolean;
  readonly def: { readonly behaviour: BehaviourId; readonly speed: number };
}

/** Seconds a bomb flying at `speedMul` of the plain bomb takes to cover `dist` px (capped). */
export function flightSeconds(dist: number, speedMul = 1): number {
  return Math.min(LEAD_MAX_S, Math.max(0, dist) / (BOLT_SPEED * Math.max(0.1, speedMul)));
}

/** Where a motion will be after `seconds` (a copy is stepped; the target itself is untouched). */
export function predictMotion(
  b: BehaviourId,
  m: Motion,
  seconds: number,
  bounds: Bounds,
  speed: number,
  size: number,
  maxS: number = LEAD_MAX_S,
): Pt {
  const c: Motion = { ...m };
  let left = Math.max(0, Math.min(maxS, seconds));
  while (left > 1e-6) {
    const dt = Math.min(LEAD_STEP_S, left);
    stepMotion(b, c, dt, bounds, speed, size);
    left -= dt;
  }
  return { x: c.x, y: c.y };
}

/**
 * The point to aim a bomb from `origin` at so it meets `t`: its motion run forward for the flight
 * time, refined for the new distance. A boss (moved by its own script) is aimed where it is. With the
 * `pay` arm on, `seconds` gives the shot's own flight time for a distance (the same rule its bolt flies
 * by), so a slower shot leads further and still lands on what was aimed at.
 */
export function leadPoint(
  t: Leadable,
  origin: Pt,
  bounds: Bounds,
  speedMul = 1,
  seconds?: (dist: number) => number,
): Pt {
  if (t.isBoss || isPosted(t)) return { x: t.x, y: t.y };
  const kx = t.x - t.m.x;
  const ky = t.y - t.m.y;
  const speed = t.def.speed * t.speedScale;
  const maxS = seconds ? pick(LEAD_MAX_PAY_S, CALM_FLIGHT.leadMaxS) : LEAD_MAX_S;
  let at: Pt = { x: t.x, y: t.y };
  for (let i = 0; i < LEAD_PASSES; i++) {
    const d = Math.hypot(at.x - origin.x, at.y - origin.y);
    const s = seconds ? Math.min(maxS, seconds(d)) : flightSeconds(d, speedMul);
    const p = predictMotion(t.def.behaviour, t.m, s, bounds, speed, t.size, maxS);
    const keep = Math.exp(-KNOCK_DECAY * s);
    at = { x: p.x + kx * keep, y: p.y + ky * keep };
  }
  return at;
}
