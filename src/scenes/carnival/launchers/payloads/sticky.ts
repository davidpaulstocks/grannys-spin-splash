/**
 * The sticky blob (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: what it
 * rides when it lands on a creature, what it catches (anything whose body touches its reach), and the
 * order it pops them in. Version 1: nothing it catches is slowed. Unit-tested in
 * `tests/unit/payStickyBoomerang.test.ts`; drawn by `StickyFx.ts`.
 */

import type { Pt } from '../launcherRules';
import { STICKY } from './payload2.data';

/** A thing the blob can meet: where it is, how big, its id. */
export interface Touchable extends Pt {
  readonly r: number;
  readonly id: number;
}

/** What a blob landing at (x, y) rides: the creature whose body is nearest, within `slack` px of its edge (null: none). */
export function rideOn<T extends Touchable>(
  x: number,
  y: number,
  things: readonly T[],
  slack: number = STICKY.rideSlackPx,
): T | null {
  let best: T | null = null;
  let bestGap = Infinity;
  for (const t of things) {
    const gap = Math.hypot(t.x - x, t.y - y) - t.r;
    if (gap <= slack && gap < bestGap) {
      best = t;
      bestGap = gap;
    }
  }
  return best;
}

/** Whether a thing touches a blob at (x, y) reaching `r` px: its body's edge within that reach. */
export function touches(t: Touchable, x: number, y: number, r: number): boolean {
  return Math.hypot(t.x - x, t.y - y) - t.r <= r;
}

/**
 * The ids a blob at (x, y) of reach `r` catches this frame among `things`, beyond the ones `caught`
 * already, nearest first, never past `STICKY.maxCaught` in all.
 */
export function newlyCaught(
  things: readonly Touchable[],
  x: number,
  y: number,
  r: number,
  caught: ReadonlySet<number>,
): number[] {
  const room = STICKY.maxCaught - caught.size;
  if (room <= 0) return [];
  return things
    .filter((t) => !caught.has(t.id) && touches(t, x, y, r))
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
    .slice(0, room)
    .map((t) => t.id);
}

/** How swollen the blob is at `age` s (1 at rest), and how much it glows (0 to 1): it pulses faster near its pop. */
export function blobPulse(age: number, life: number): { scale: number; glow: number } {
  const near = Math.max(0, Math.min(1, age / Math.max(1e-6, life)));
  const phase = age * STICKY.pulseHz * (1 + near) * Math.PI * 2;
  const wave = 0.5 + 0.5 * Math.sin(phase);
  return { scale: 1 + STICKY.pulse * wave * (0.6 + 0.4 * near), glow: wave };
}
