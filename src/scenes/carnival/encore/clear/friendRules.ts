/**
 * The friends' show as pure rules (unit-tested): which creatures each friend dashes to, and where a
 * friend is in its turn (out of the strip, dashing to creature k, bonking it, or flying home).
 */

import { FRIEND } from './encoreClear.data';

export interface Spot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

/**
 * Deals the creatures out: friends take turns, each picking the nearest creature left to where it
 * perches, at most `maxEach` each and `maxPops` in all. Returns each friend's creature ids in order.
 */
export function dealFriends(
  targets: readonly Spot[],
  perches: readonly { x: number; y: number }[],
  maxEach: number = FRIEND.maxEach,
  maxPops = 6,
): number[][] {
  const left = [...targets];
  const out: number[][] = perches.map(() => []);
  let total = 0;
  for (let round = 0; round < maxEach; round++)
    for (let m = 0; m < perches.length; m++) {
      const p = perches[m];
      if (!p || left.length === 0 || total >= maxPops) continue;
      let best = 0;
      for (let k = 1; k < left.length; k++) {
        const a = left[k];
        const b = left[best];
        if (a && b && Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y)) best = k;
      }
      const t = left.splice(best, 1)[0];
      if (t) {
        out[m]?.push(t.id);
        total++;
      }
    }
  return out;
}

export type Segment =
  | { readonly kind: 'wait' }
  | { readonly kind: 'out'; readonly p: number }
  | { readonly kind: 'dash'; readonly k: number; readonly p: number }
  | { readonly kind: 'bonk'; readonly k: number; readonly p: number }
  | { readonly kind: 'back'; readonly p: number }
  | { readonly kind: 'done' };

/** How long a friend's turn takes with `dashes` creatures (a friend with none still hops out and back). */
export function turnMs(dashes: number): number {
  const d = Math.max(1, dashes);
  return FRIEND.outMs + d * (FRIEND.dashMs + FRIEND.bonkMs) + FRIEND.backMs;
}

/** The whole show with `n` friends of at most `dashes` each, ms. */
export function showMs(n: number, dashes: number): number {
  return n <= 0 ? 0 : (n - 1) * FRIEND.staggerMs + turnMs(dashes);
}

/** Where friend `i` stands in its turn `ms` after the show began, with `dashes` creatures to dash to. */
export function segmentAt(ms: number, i: number, dashes: number): Segment {
  let t = ms - i * FRIEND.staggerMs;
  if (t < 0) return { kind: 'wait' };
  if (t < FRIEND.outMs) return { kind: 'out', p: t / FRIEND.outMs };
  t -= FRIEND.outMs;
  const d = Math.max(1, dashes);
  for (let k = 0; k < d; k++) {
    if (t < FRIEND.dashMs) return { kind: 'dash', k, p: t / FRIEND.dashMs };
    t -= FRIEND.dashMs;
    if (t < FRIEND.bonkMs) return { kind: 'bonk', k, p: t / FRIEND.bonkMs };
    t -= FRIEND.bonkMs;
  }
  if (t < FRIEND.backMs) return { kind: 'back', p: t / FRIEND.backMs };
  return { kind: 'done' };
}

/** Back.Out easing (overshoot 1.6, as the design system's bouncy ease). */
export function backOut(p: number): number {
  const s = 1.6;
  const q = Math.max(0, Math.min(1, p)) - 1;
  return q * q * ((s + 1) * q + s) + 1;
}
