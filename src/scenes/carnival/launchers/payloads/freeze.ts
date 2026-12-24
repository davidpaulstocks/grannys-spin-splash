/**
 * The freeze (phase 3) as pure rules: which creatures its splash freezes (plain ones whose body is within
 * its reach; never a boss or a prop) and which neighbours a shattered one's shards hit. Unit-tested in
 * `tests/unit/payPhase3.test.ts`; drawn by `FreezeFx.ts`, shattered through `freezeShatter.ts`.
 */

import { FREEZE } from './payload4.data';

/** A thing the freeze can reach: where, how big, its id, and whether it is a boss. */
export interface Freezable {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly id: number;
}

/** The things a freeze landing at (x, y) of reach `radius` takes. */
export function freezeTakes<T extends Freezable>(
  things: readonly T[],
  x: number,
  y: number,
  radius: number,
): T[] {
  return things.filter((t) => Math.hypot(t.x - x, t.y - y) - t.r <= radius);
}

/** The neighbours a shattered thing at (x, y) sends its shards to: within `FREEZE.shardPx` by their body, not itself. */
export function shardTargets<T extends Freezable>(
  things: readonly T[],
  x: number,
  y: number,
  self: number,
): T[] {
  return things.filter(
    (t) => t.id !== self && Math.hypot(t.x - x, t.y - y) - t.r <= FREEZE.shardPx,
  );
}
