/**
 * Which things a bolt may hit: a cage shot meets only the cage, a shot locked on a prize (heart, coin,
 * treat, Gong) meets only that prize (no creature on the way absorbs it), and a thrown roller meets
 * nothing until it touches down and a mega nothing until its last stretch (the `pay` arm).
 */

import { flownOver } from '../freeaim/depthPick';
import { isGoldThing } from '../duel/goldLive';
import type { Bolt, Hittable } from './fire.types';

export function boltSkips(
  b: Pick<Bolt, 'cageOnly' | 'onlyId' | 'over'> & Partial<Pick<Bolt, 'landAt'>> & Partial<Pick<Bolt, 'left' | 'high'>>,
  h: Hittable,
): boolean {
  // The boss's gold thing is hit by any throw, whatever it was meant for and however high it flies.
  if (isGoldThing(h.id)) return !!b.cageOnly;
  return (
    !!b.high ||
    flownOver(b.landAt, h) ||
    (b.over !== undefined && b.over !== null && (b.left ?? 0) > b.over) ||
    (b.cageOnly && h.kind !== 'cage') ||
    (b.onlyId !== undefined && h.id !== b.onlyId)
  );
}
