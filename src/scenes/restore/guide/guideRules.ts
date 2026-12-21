/** Pure rules of guide/ (lane 6): which thing glows, where the glove is, when the mouse picture shows, how a fade eases. */

import { HAND_LOOP_MS, HAND_REST_MS, CLICK_HINT_MS, CLICK_HINT_SHOWINGS } from '../restore.data';
import type { CastMember, Point } from '../restore.types';
import { CLICK_HINT_GAP_MS, HAND_SCRUBS } from './guide.data';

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
