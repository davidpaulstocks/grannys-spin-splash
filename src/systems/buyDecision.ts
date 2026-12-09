/**
 * What pressing BUY on a blaster does (pure, unit-tested). Only the strictly next rung can be
 * bought, and only when no purchase lock holds; a press that cannot go through must not start
 * the coin pour or move the balance (the owner, 2026-12-09: "gold flowing into it and my balance
 * reduce, then the balance goes back up. It's confusing").
 */

export type BuyDecision = 'owned' | 'short' | 'waits' | 'buy';

export interface BuyFacts {
  readonly owned: boolean;
  readonly isNext: boolean;
  readonly locked: boolean;
  readonly vault: number;
  readonly price: number;
}

/** Owned: nothing. Short of coins: 'short'. Coins enough but locked or not the next rung: 'waits' (padlock, no pour). Else 'buy'. */
export function decideBuy(f: BuyFacts): BuyDecision {
  if (f.owned) return 'owned';
  if (f.vault < f.price) return 'short';
  if (f.locked || !f.isNext) return 'waits';
  return 'buy';
}
