/** A flung body's flight: gravity, bounces off the field's edge, and when it is done (pure over its records). */

import type { Bounds, Motion } from './behaviours';
import { FLIGHT, type Reaction } from './reactions.data';
import { reactionScale } from './tempo/tempoState';

const GRAVITY_PX_S2 = 520;
/** A flip is thrown this share of its speed upward. */
const FLIP_LIFT = -0.7;
/** A flung body keeps this much speed through a bounce. */
const BOUNCE_KEEP = 0.85;

export interface FlightState {
  vx: number;
  vy: number;
  spin: number;
  bounces: number;
  t: number;
  max: number;
  /** A send-off: it flies right off the stage and ends only when its time is up. */
  offstage?: boolean;
  /** An exit is being watched (`hitfeel/exits/`): it can knock others for this long, as it always could, and the rest of `max` is only the picture. */
  reach?: number;
  /** It is past its reach: it stays where it is and knocks nobody. */
  spent?: boolean;
}

/** Moves the flight on by `dt`; true if it bounced this step (the body squashes). */
export function stepFlight(
  f: FlightState,
  m: Motion,
  size: number,
  bounds: Bounds,
  dt: number,
): boolean {
  f.t += dt;
  if (f.reach !== undefined && f.t >= f.reach) f.spent = true;
  if (f.spent) return false;
  m.x += f.vx * dt;
  m.y += f.vy * dt;
  f.vy += GRAVITY_PX_S2 * dt;
  if (f.offstage) return false;
  const r = size / 2;
  const hitX = m.x < bounds.left + r || m.x > bounds.right - r;
  const hitY = m.y < bounds.top + r || m.y > bounds.bottom - r;
  if (!hitX && !hitY) return false;
  if (f.bounces <= 0) {
    if (f.reach === undefined) f.t = f.max;
    else f.spent = true;
    return false;
  }
  f.bounces--;
  if (hitX) f.vx = -f.vx * BOUNCE_KEEP;
  if (hitY) f.vy = -f.vy * BOUNCE_KEEP;
  m.x = Math.min(bounds.right - r, Math.max(bounds.left + r, m.x));
  m.y = Math.min(bounds.bottom - r, Math.max(bounds.top + r, m.y));
  return true;
}

/** The flight a flinging reaction starts, sent off along the unit direction (ux, uy). */
export function startFlight(reaction: Reaction, ux: number, uy: number): FlightState {
  const f = FLIGHT[reaction as keyof typeof FLIGHT];
  const up = reaction === 'flip' ? FLIP_LIFT : 0;
  const upward = reaction === 'popup';
  return {
    vx: upward ? ux * f.speed * 0.15 : ux * f.speed,
    vy: upward ? -f.speed : uy * f.speed + up * f.speed,
    spin: f.spin * (ux >= 0 ? 1 : -1),
    bounces: f.bounces,
    t: 0,
    max: f.seconds * reactionScale(),
  };
}

/** Lets a flight be watched for `seconds` without lengthening the time or the way in which it can knock others. */
export function watchFlight(f: FlightState, seconds: number, knocks = true): void {
  f.reach = knocks ? f.max : 0;
  f.spent = !knocks;
  f.max = seconds;
}
