/**
 * How a payload's bolt looks in flight beyond its lob, for `BoltLook` (pure): how far from the eye it
 * is (a boomerang comes back, so it nears the eye again as it flies home; a pinball, not lobbed, keeps
 * one depth all the way) and how its body turns (a
 * rolling roller rolls, a boomerang spins flat).
 */

import type { Bolt } from '../../controls/fire.types';
import { loopDepth } from './boomerang';
import { BOOMERANG } from './payload2.data';
import { PINBALL } from './payload4.data';
import { rollTurn } from './roller';

/** A boomerang's depth for its picture (0 near the eye, 1 at the aimed spot), a pinball's fixed one; null for any other bolt (its way left says). */
export function payProgress(b: Pick<Bolt, 'path' | 'bounce'>): number | null {
  if (b.bounce) return PINBALL.depth;
  return b.path ? loopDepth(b.path.u) : null;
}

/** How far its body has turned, rad: a boomerang's spin, a rolling roller's roll for a drawn radius `r`; null for any other bolt. */
export function payTurn(b: Pick<Bolt, 'left' | 'roll' | 'path'>, r: number): number | null {
  if (b.path) return b.path.u * BOOMERANG.spins * Math.PI * 2;
  return rollTurn(b, r);
}
