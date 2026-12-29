/**
 * Hits in a row where a throw is one bomb: the chain is a count of throws that found something, never a
 * splash that travels. A miss ends it. The scene's own chain (`Combo`) holds the number, so everything
 * that reads it (the pay's multiple, the callouts, the rainbow, the villain's gold) follows.
 */

import { chainMade } from '../../../systems/funnelVerb';
import { milestone } from '../../../systems/milestones';
import type { Combo } from '../carnivalRules';
import { first10ChainEnd } from '../first10/first10State';
import { payoutSeam } from '../payout/payoutSeam';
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

/** The blaster's miss hook: `was` as before, and where a throw is one bomb the count is over. */
export function missEnds(
  p: { readonly combo: Combo },
  was: (x: number, y: number) => void,
): (x: number, y: number) => void {
  return (x, y) => {
    if (oneBombNow()) p.combo.chain = 0;
    was(x, y);
  };
}
