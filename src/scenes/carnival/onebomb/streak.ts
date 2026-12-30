/**
 * Hits in a row where a throw is one bomb: the chain is a count of throws that found something, never a
 * splash that travels. A miss takes one off it (HUD truth, `?missone=0` clears it as before), a near miss none. The scene's own chain (`Combo`) holds the number, so everything
 * that reads it (the pay's multiple, the callouts, the rainbow, the villain's gold) follows.
 */

import { chainMade } from '../../../systems/funnelVerb';
import { milestone } from '../../../systems/milestones';
import type { Combo } from '../carnivalRules';
import { first10ChainEnd } from '../first10/first10State';
import { payoutSeam } from '../payout/payoutSeam';
import { featureOn } from '../../../systems/featureSwitch';
import { chainAfterMiss } from '../hudtruth/hudtruthRules';
import { MISS_ONE_ON, MISS_ONE_PARAM } from '../hudtruth/hudtruth.data';
import { lastShot, missFeelOn, nearlyHit } from '../hitfeel/miss/missRules';
import type { Hittable } from '../controls/fire.types';
import { oneBombNow } from './onebombRules';

/** A throw popped a creature at (x, y), its hit the `n`th in a row; returns it. */
export function inARow(n: number, x: number, y: number): number {
  if (n >= 2) {
    milestone({ kind: 'link', n });
    payoutSeam.chain?.(n);
    first10ChainEnd(n, x, y);
    chainMade(n);
  }
  return n;
}

/** The blaster's miss hook: `was` as before, and where a throw is one bomb the chain drops by one. */
export function missEnds(
  p: { readonly combo: Combo; hittables?(): readonly Hittable[] },
  was: (x: number, y: number) => void,
): (x: number, y: number) => void {
  return (x, y) => {
    const near = missFeelOn() && nearlyHit(x, y, p.hittables?.() ?? []) !== null;
    if (oneBombNow() && !near)
      p.combo.chain = chainAfterMiss(p.combo.chain, featureOn(MISS_ONE_PARAM, MISS_ONE_ON));
    lastShot.missed?.();
    was(x, y);
  };
}
