/** Pure rules of guide/ (lane 6): which thing glows, where the glove is, when the mouse picture shows, how a fade eases. */

import {
  CLICK_HINT_MS,
  CLICK_HINT_SHOWINGS,
  HAND_LOOP_MS,
  HAND_REST_MS,
  HAND_TRAVEL_MS,
  HINT_AFTER_MS,
  OPEN_HAND_MS,
  STILL_HAND_MS,
  STILL_HAND_WINDOW_MS,
} from '../restore.data';
import type { CastMember, Point } from '../restore.types';
import { CLICK_HINT_GAP_MS, HAND_DROP, HAND_SCRUBS, HAND_SWING } from './guide.data';

/**
 * The faded or soaking musician that should glow: the nearest to the last landing; before any
 * landing, the one that joins first (the lowest seat). Null when none is faded.
 */
export function glowTarget(members: readonly CastMember[], last: Point | null): CastMember | null {
  let best: CastMember | null = null;
  let bestD = Infinity;
  for (const m of members) {
    if (m.state !== 'faded' && m.state !== 'soaking') continue;
    const d = last ? Math.hypot(m.x - last.x, m.y - last.y) : m.seat;
    if (d < bestD) {
      best = m;
      bestD = d;
    }
  }
  return best;
}

export interface HandPose {
  /** -1 to 1 across the scrub's travel. */
  readonly swing: number;
  /** True while resting between loops. */
  readonly resting: boolean;
}

/** Where the glove is `ms` into its life: three scrubs over `HAND_LOOP_MS`, then `HAND_REST_MS` of rest, repeating. */
export function handPose(ms: number): HandPose {
  const cycle = HAND_LOOP_MS + HAND_REST_MS;
  const t = ((ms % cycle) + cycle) % cycle;
  if (t >= HAND_LOOP_MS) return { swing: 0, resting: true };
  return { swing: Math.sin((t / HAND_LOOP_MS) * HAND_SCRUBS * Math.PI * 2), resting: false };
}

/**
 * Whether the mouse picture shows: from the first return (`firstBackAt`, null before it) until the
 * first press, `CLICK_HINT_MS` at a time, at most `CLICK_HINT_SHOWINGS` times, a gap between.
 */
export function clickHintShowing(
  now: number,
  firstBackAt: number | null,
  pressed: boolean,
): boolean {
  if (pressed || firstBackAt === null) return false;
  const cycle = CLICK_HINT_MS + CLICK_HINT_GAP_MS;
  const since = now - firstBackAt;
  if (since < 0 || Math.floor(since / cycle) >= CLICK_HINT_SHOWINGS) return false;
  return since % cycle < CLICK_HINT_MS;
}

/** Moves `current` toward `target` at one unit per `fadeMs`, over `delta` ms. */
export function approach(current: number, target: number, delta: number, fadeMs: number): number {
  const step = delta / fadeMs;
  if (current < target) return Math.min(target, current + step);
  return Math.max(target, current - step);
}

export interface HandReading {
  /** Ms since soak last rose anywhere (or since the place opened). */
  readonly idleMs: number;
  /** Ms the pointer has stayed still. */
  readonly stillMs: number;
  /** Ms since play opened (the gust is over). */
  readonly sinceOpenMs: number;
  readonly placeIndex: number;
  /** Soak has risen since the place opened. */
  readonly soakedSinceOpen: boolean;
}

/**
 * Whether the glove is due: nothing soaked for `HINT_AFTER_MS`; or, in the first minute, a pointer
 * still for `STILL_HAND_MS`; or, from the second place on, the place's first `OPEN_HAND_MS` before
 * anything has been soaked (the glove is already travelling to the ring as the place appears).
 */
export function handDue(r: HandReading): boolean {
  if (r.idleMs >= HINT_AFTER_MS) return true;
  if (r.sinceOpenMs < STILL_HAND_WINDOW_MS && r.stillMs >= STILL_HAND_MS) return true;
  return r.placeIndex >= 1 && r.sinceOpenMs < OPEN_HAND_MS && !r.soakedSinceOpen;
}

/** Smooth ease of 0 to 1 (ease in and out). */
function ease(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export interface HandPlace {
  readonly x: number;
  readonly y: number;
  /** True while the glove still glides from the pointer; false once it is scrubbing or resting. */
  readonly travelling: boolean;
  readonly resting: boolean;
}

/**
 * Where the glove is `ageMs` after it appeared: it glides from `from` (the pointer's last place)
 * to the ring over `HAND_TRAVEL_MS`, then scrubs there as `handPose` says, with `r` the ring's radius.
 */
export function handPlace(
  ageMs: number,
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  r: number,
): HandPlace {
  const rest = { x: to.x, y: to.y + r * HAND_DROP };
  if (ageMs < HAND_TRAVEL_MS) {
    const e = ease(ageMs / HAND_TRAVEL_MS);
    return {
      x: from.x + (rest.x - from.x) * e,
      y: from.y + (rest.y - from.y) * e,
      travelling: true,
      resting: false,
    };
  }
  const pose = handPose(ageMs - HAND_TRAVEL_MS);
  return {
    x: rest.x + pose.swing * r * HAND_SWING,
    y: rest.y,
    travelling: false,
    resting: pose.resting,
  };
}
