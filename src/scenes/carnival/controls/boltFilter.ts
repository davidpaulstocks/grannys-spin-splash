/**
 * Which things a bolt may hit: a cage shot meets only the cage, a shot locked on a prize (heart, coin,
 * treat, Gong) meets only that prize (no creature on the way absorbs it), and a thrown roller meets
 * nothing until it touches down (the `pay` arm's roller).
 */

import type { Bolt, Hittable } from './fire.types';

export function boltSkips(b: Pick<Bolt, 'cageOnly' | 'onlyId' | 'roll'>, h: Hittable): boolean {
  return (
    !!b.roll?.air ||
    (b.cageOnly && h.kind !== 'cage') ||
    (b.onlyId !== undefined && h.id !== b.onlyId)
  );
}
