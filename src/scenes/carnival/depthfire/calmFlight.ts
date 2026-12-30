/**
 * The calm Garden's long flight (pure over the bolt, unit-tested): a bomb a second in the air would miss
 * whatever moves, so it follows, gently, the one thing it was aimed at. It flies over everything else
 * and can touch only in its last stretch, where its arc comes down. A throw at nothing follows nothing:
 * it lands where it was aimed, so a miss is a miss.
 */

import type { Bolt, Hittable } from '../controls/fire.types';
import { BOLT_RADIUS, BOLT_SPEED } from '../carnival.data';
import { CALM_FLIGHT } from '../calm/calm.data';
import { aimPx, oneStep, type OneFlight } from '../onebomb/oneAir';
import { timeLeft } from '../onebomb/weightRules';
import { ONE_LIVE_PX } from '../onebomb/onebomb.weight.data';
import { oneBombNow, oneOr } from '../onebomb/onebombRules';
import type { DepthFlight } from './DepthFire';
import { feel } from '../pullfeel/depthFeelHook';
import { homing } from '../touchfix/homing';

/** Where thing `h` will be in `seconds` (where it is, when nobody can say). */
export type Foresee = (h: Hittable, seconds: number) => { x: number; y: number };
export const stays: Foresee = (h) => h;

export interface Chase extends OneFlight {
  /** What it was aimed at, or null. */
  id: number | null;
  /** The way flown, and the way at first. */
  flown: number;
  readonly first: number;
  readonly speed: number;
}

/** The thing a throw at `spot` is meant for: the nearest whose body (now, or by the landing) is under it. */
export function chaseFor(
  spot: { x: number; y: number },
  seconds: number,
  things: readonly Hittable[],
  foresee: Foresee,
): number | null {
  let best: number | null = null;
  let least = Infinity;
  const near = oneOr<number>(CALM_FLIGHT.chasePx, aimPx());
  for (const h of things) {
    const then = foresee(h, seconds);
    const off =
      Math.min(
        Math.hypot(then.x - spot.x, then.y - spot.y),
        Math.hypot(h.x - spot.x, h.y - spot.y),
      ) - h.r;
    if (off < near && off < least) {
      least = off;
      best = h.id;
    }
  }
  return best;
}

const turn = (from: number, to: number, most: number): number => {
  const d = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.max(-most, Math.min(most, d));
};

/** Seconds until it is down. */
const comesIn = (meet: number, c: Chase, pace: number): number =>
  oneBombNow()
    ? (timeLeft(c.flown / Math.max(1, meet)) * meet) / (BOLT_SPEED * c.speed)
    : Math.max(0, meet - c.flown) / pace;

type Flier = Pick<Bolt, 'x' | 'y' | 'angle' | 'left' | 'speed' | 'size' | 'high'>;

/** One frame of `b`'s flight, before it moves: turned toward its thing, its way stretched or cut to it, and whether it is low enough to touch. */
export function chaseStep(
  b: Flier,
  f: Pick<DepthFlight, 'meet'> & { meet: number },
  c: Chase,
  things: readonly Hittable[],
  dt: number,
  foresee: Foresee,
): void {
  const pace = BOLT_SPEED * (b.speed ?? 1);
  const step = pace * dt;
  let end: { y: number; meets: boolean } | null = null;
  const h = c.id === null ? undefined : things.find((t) => t.id === c.id);
  if (h) {
    const at = foresee(h, comesIn(f.meet, c, pace));
    b.angle = turn(b.angle, Math.atan2(at.y - b.y, at.x - b.x), (feel()?.turnPerS ?? CALM_FLIGHT.turnPerS) * dt * homing().turn);
    const reach = (h.r + BOLT_RADIUS * b.size) * 0.9;
    const want = c.flown + Math.max(1, Math.hypot(at.x - b.x, at.y - b.y) - reach);
    const lo = c.first * (1 - CALM_FLIGHT.stretch * homing().stretch);
    const hi = c.first * (1 + CALM_FLIGHT.stretch * homing().stretch);
    // Never more than half a step a frame, so its way only ever shortens.
    const by = Math.max(-step / 2, Math.min(step / 2, Math.max(lo, Math.min(hi, want)) - f.meet));
    f.meet += by;
    b.left = Math.max(b.left + by, f.meet - c.flown + reach);
    const on = f.meet - c.flown;
    const off = Math.hypot(
      at.x - b.x - Math.cos(b.angle) * on,
      at.y - b.y - Math.sin(b.angle) * on,
    );
    end = { y: at.y, meets: off <= reach / 0.9 + 1 };
  }
  oneStep(b, f.meet, c, end, dt);
  // Thrown at nothing it touches nothing: a miss is plainly a miss.
  b.high =
    (oneBombNow() && !h) ||
    f.meet - c.flown > Math.max(oneOr<number>(CALM_FLIGHT.livePx, ONE_LIVE_PX), step * 1.5);
  c.flown += step;
}
