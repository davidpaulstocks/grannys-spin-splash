/**
 * The roller (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: thrown, it
 * touches nothing until it lands a third of the way along the aim line; then it rolls up the line to
 * the aimed point and `ROLLER.pastPx` past it at `ROLLER.speedPxS`, bowling through everything within
 * `ROLLER.widthMul` times its width, and splashes small where it stops. Unit-tested in
 * `tests/unit/payRoller.test.ts`.
 */

import { BOLT_RADIUS, BOLT_SPEED } from '../../carnival.data';
import type { RollState } from '../../controls/fire.types';
import type { Pt } from '../launcherRules';
import { rollerTouchdown, speedMulFor } from '../flight/flightTimeRules';
import { ROLLER } from './payload.data';

/** A rolling bolt passes through this many things. */
export const ROLL_PIERCE = 99;

/** What the roll needs of a bolt. */
export interface RollBolt {
  left: number;
  speed?: number;
  pierce: number;
  ricochets: number;
  floorBounce?: boolean;
  exact?: boolean;
  reachMul?: number;
  splash?: number;
  shake?: number;
  over?: number | null;
  roll?: RollState | null;
}

/**
 * Readies a roller as it leaves: it flies only to its touchdown (`left` from the muzzle; `aimed` is the
 * aimed distance), touching nothing on the way, and keeps the rest of its way, its splash for where it
 * stops and the splash (`bowl`) for every thing it bowls.
 */
export function readyRoll(b: RollBolt, aimed: number, bowl = 0): void {
  const air = rollerTouchdown(aimed);
  b.roll = {
    air: true,
    rest: Math.max(0, b.left - air) + ROLLER.pastPx,
    endSplash: b.splash ?? 0,
    endShake: b.shake ?? 0,
    bowl,
  };
  b.splash = 0;
  b.shake = 0;
  b.over = 0;
  b.left = Math.max(1, air);
}

/**
 * A roller set off late from a cup (a two-part rig holds its shot, then starts it with its whole way
 * from the cup): its throw is sized again from there, a third to its touchdown and the rest rolled.
 */
export function resizeRoll(b: RollBolt): void {
  const r = b.roll;
  if (!r?.air) return;
  const air = rollerTouchdown(b.left);
  r.rest = Math.max(0, b.left - air) + ROLLER.pastPx;
  b.left = Math.max(1, air);
  b.speed = speedMulFor('roller', b.left);
}

/** It has touched down: from here it rolls on along its line through everything, at the roll's speed. */
export function startRoll(b: RollBolt): void {
  if (!b.roll) return;
  b.roll.air = false;
  b.left = b.roll.rest;
  b.speed = ROLLER.speedPxS / BOLT_SPEED;
  b.pierce = Math.max(b.pierce, ROLL_PIERCE);
  b.reachMul = ROLLER.widthMul;
  b.splash = b.roll.bowl;
  b.over = null;
  b.exact = true;
  b.ricochets = 0;
  b.floorBounce = false;
}

/** How far it has rolled, px (0 in the air). */
export function rolledPx(b: Pick<RollBolt, 'left' | 'roll'>): number {
  return b.roll && !b.roll.air ? Math.max(0, b.roll.rest - b.left) : 0;
}

/** How far its body has turned while rolling, rad, for a drawn radius `r` (null while it is not rolling). */
export function rollTurn(b: Pick<RollBolt, 'left' | 'roll'>, r: number): number | null {
  return b.roll && !b.roll.air ? (rolledPx(b) * ROLLER.spinPerPx) / Math.max(1, r) : null;
}

/** The lane the preview draws: from its touchdown to where it stops, and the half width it bowls through. */
export interface Lane {
  readonly from: Pt;
  readonly to: Pt;
  readonly half: number;
}

/** The lane of a roller of hit size `size` thrown from `origin` along `angle` at a point `dist` px away. */
export function rollLane(origin: Pt, angle: number, dist: number, size: number): Lane {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const a = rollerTouchdown(dist);
  const b = Math.max(0, dist) + ROLLER.pastPx;
  return {
    from: { x: origin.x + ux * a, y: origin.y + uy * a },
    to: { x: origin.x + ux * b, y: origin.y + uy * b },
    half: BOLT_RADIUS * size * ROLLER.widthMul,
  };
}

/** Whether a thing at (x, y) of radius `r` is in the lane (its edge within the half width of the rolled part). */
export function inLane(lane: Lane, x: number, y: number, r: number): boolean {
  const dx = lane.to.x - lane.from.x;
  const dy = lane.to.y - lane.from.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - lane.from.x) * dx + (y - lane.from.y) * dy) / len2));
  const off = Math.hypot(x - (lane.from.x + dx * t), y - (lane.from.y + dy * t));
  return off <= lane.half + r;
}
