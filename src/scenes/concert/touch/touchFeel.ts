/** How the grabbed gun feels (pure, unit-tested): a gain that follows the thumb's speed, a critically damped spring, and a gentle pull onto the instrument being travelled toward. */

import {
  ASSIST_CONE_COS,
  ASSIST_FADE_SPEED,
  ASSIST_PULL,
  ASSIST_REACH_PX,
  ASSIST_SETTLE_SCALE,
  ASSIST_STICKY_MS,
  GRAB_GAIN_FAST,
  GRAB_GAIN_SLOW,
  GRAB_SPEED_FAST,
  GRAB_SPEED_SLOW,
  SPRING_MAX_STEP_MS,
  SPRING_OMEGA,
  TRAVEL_MIN_SPEED,
} from './touch.data';
import type { Pt } from './touchRules';

/** A disc that can be pulled onto; `id` names it from frame to frame. */
export interface AssistDisc extends Pt {
  readonly id: number;
  readonly r: number;
}

/** The instrument the pull is holding on to, until `until`. */
export interface AssistLock {
  readonly id: number;
  readonly until: number;
}

/** The gain for a thumb moving `speed` px per ms: slow is precise, fast travels further. */
export function gainForSpeed(speed: number): number {
  const t = Math.min(
    1,
    Math.max(0, (speed - GRAB_SPEED_SLOW) / (GRAB_SPEED_FAST - GRAB_SPEED_SLOW)),
  );
  return GRAB_GAIN_SLOW + (GRAB_GAIN_FAST - GRAB_GAIN_SLOW) * t;
}

/** A spring's state on one axis. */
export interface Spring {
  readonly pos: number;
  readonly vel: number;
}

/** One exact step of a critically damped spring toward `goal` over `dtMs` (no overshoot, no blow-up at any step). */
export function springStep(s: Spring, goal: number, dtMs: number, omega = SPRING_OMEGA): Spring {
  const dt = Math.min(dtMs, SPRING_MAX_STEP_MS) / 1000;
  const c1 = s.pos - goal;
  const c2 = s.vel + omega * c1;
  const e = Math.exp(-omega * dt);
  return { pos: goal + (c1 + c2 * dt) * e, vel: (c2 - omega * (c1 + c2 * dt)) * e };
}

/** The direction the thumb is travelling as a unit vector, or null when it is too slow to have one. */
export function travelDirection(move: Pt, speed: number): Pt | null {
  const len = Math.hypot(move.x, move.y);
  if (len === 0 || speed < TRAVEL_MIN_SPEED) return null;
  return { x: move.x / len, y: move.y / len };
}

/**
 * Where the crosshair is pulled to: the thumb's aim point `target`, drawn part of the way onto the
 * instrument ahead of it. A flick (`speed` high) is not pulled; an instrument chosen is kept
 * `ASSIST_STICKY_MS` after it was last the best one, so the pull does not flicker between two.
 */
export function assistGoal(
  target: Pt,
  travel: Pt | null,
  speed: number,
  discs: readonly AssistDisc[],
  lock: AssistLock | null,
  now: number,
): { goal: Pt; lock: AssistLock | null } {
  const wanted = (d: AssistDisc): boolean => {
    const dx = d.x - target.x;
    const dy = d.y - target.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= d.r * ASSIST_SETTLE_SCALE) return true;
    if (dist > ASSIST_REACH_PX + d.r || travel === null) return false;
    return (dx * travel.x + dy * travel.y) / Math.max(1, dist) >= ASSIST_CONE_COS;
  };
  const held = lock && now < lock.until ? discs.find((d) => d.id === lock.id) : undefined;
  // A held instrument is let go as soon as the thumb is heading away from it.
  let pick: AssistDisc | undefined = held && wanted(held) ? held : undefined;
  if (!pick) {
    let best = Infinity;
    for (const d of discs) {
      const dx = d.x - target.x;
      const dy = d.y - target.y;
      const dist = Math.hypot(dx, dy);
      if (dist > ASSIST_REACH_PX + d.r) continue;
      const near = dist <= d.r * 1.2;
      const ahead =
        travel !== null && (dx * travel.x + dy * travel.y) / Math.max(1, dist) >= ASSIST_CONE_COS;
      if (!near && !ahead) continue;
      if (dist < best) {
        best = dist;
        pick = d;
      }
    }
  }
  if (!pick) return { goal: target, lock: null };
  const fade = 1 - Math.min(1, Math.max(0, speed / ASSIST_FADE_SPEED));
  const pull = ASSIST_PULL * fade;
  const next = { id: pick.id, until: now + ASSIST_STICKY_MS };
  return {
    goal: { x: target.x + (pick.x - target.x) * pull, y: target.y + (pick.y - target.y) * pull },
    lock: next,
  };
}
