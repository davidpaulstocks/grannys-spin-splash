/**
 * A click's lock from the throw to the hit: the bombs of the release that belong to the clicked creature meet
 * only it, and are steered onto it every frame (`trackClick`, one line in `wallbounce/wallFlight.ts`).
 */

import { BOLT_SPEED } from '../carnival.data';
import type { Bolt, Hittable } from '../controls/fire.types';
import { depthFire } from '../depthfire/DepthFire';
import { DESKCLICK } from './deskclick.data';
import { trackStep } from './deskclickRules';

interface Pt {
  readonly x: number;
  readonly y: number;
}

/** What the release now leaving is locked on. */
export interface ClickLock {
  readonly id: number;
  /** Where the creature's own bomb of the release is aimed (a fan's and a volley's others go to their rings). */
  readonly spot: Pt;
  /** A burst's later bombs still belong to it until this time (`performance.now`), ms. */
  readonly until: number;
  /** Where to fly to on a thing that is not hit at its centre (the villain's weak point), or null: its centre. */
  readonly where: (() => Pt | null) | null;
}

/** A bomb aimed this near the lock's spot is the creature's, px. */
const ON_SPOT_PX = 6;
/** A launcher that goes through things carries on this far past the creature, px. */
const THROUGH_PX = 150;

let lock: ClickLock | null = null;
const flights = new WeakMap<Bolt, { lock: ClickLock; leftS: number }>();

export const setClickLock = (l: ClickLock | null): void => {
  lock = l;
};

/** Whether a click's release is leaving now. */
export const clickLocked = (): boolean => lock !== null && performance.now() <= lock.until;

/** Bolts that go their own way to their own creature, or roll and bounce there. */
const ownWay = (b: Bolt): boolean => !!(b.path || b.seek || b.bounce || b.roll);

/** Bolt `b` has its launcher's traits and is about to leave: it takes the lock, or forgets its last flight's. */
export function takeLock(b: Bolt): void {
  flights.delete(b);
  if (!lock || !clickLocked() || b.cageOnly || ownWay(b)) return;
  const x = b.x + Math.cos(b.angle) * b.left;
  const y = b.y + Math.sin(b.angle) * b.left;
  if (Math.hypot(x - lock.spot.x, y - lock.spot.y) > ON_SPOT_PX) return;
  b.onlyId = lock.id;
  flights.set(b, { lock, leftS: Infinity });
}

/** One frame of a locked bomb's flight; false when `b` is not one (it steers as always). */
export function trackClick(b: Bolt, things: readonly Hittable[], dt: number): boolean {
  const c = flights.get(b);
  if (!c) return false;
  const h = things.find((t) => t.id === c.lock.id);
  if (!h || b.hits.size > 0) {
    // Someone else had it: the bomb comes down where the creature was, and what stands there is met.
    flights.delete(b);
    if (b.hits.size === 0) {
      b.onlyId = undefined;
      b.landAt = { x: b.x + Math.cos(b.angle) * b.left, y: b.y + Math.sin(b.angle) * b.left };
    } else if (b.pierce > 0) b.left = Math.max(b.left, THROUGH_PX);
    return b.hits.size === 0;
  }
  // Its first frame: its launcher's own time, if that is shorter.
  if (c.leftS === Infinity)
    c.leftS = Math.min(DESKCLICK.flightS, b.left / (BOLT_SPEED * (b.speed ?? 1)));
  const to = c.lock.where?.() ?? h;
  const s = trackStep(b, to, c.leftS, dt);
  c.leftS -= dt;
  Object.assign(b, s);
  b.high = false;
  // A lobbed engine's last stretch is never shorter than this frame's step.
  if (b.over !== null && b.over !== undefined)
    b.over = Math.max(b.over, (s.left * dt) / Math.max(c.leftS + dt, dt));
  // Its drawn arc comes down on the creature too.
  const f = depthFire.live?.flights.get(b);
  if (f) {
    f.meet = Math.hypot(to.x - f.from.x, to.y - f.from.y);
    if (f.chase) Object.assign(f.chase, { endY: to.y, lean: 0 });
  }
  return true;
}
