/** The gold of a Big Win, measured against the blaster it buys. Pure; unit-tested (`tests/unit/purseJourney.test.ts`). */

import { payoutPlan, type PayoutPlan, type PerfStats } from '../../payout/payoutRules';
import { PURSE } from '../../shop/purse.curve.data';
import { winEarned } from '../../shop/purseCurve';

export interface WinAsk {
  readonly bank: number;
  /** What the blaster he holds costs (0: none is left, and nothing is paid). */
  readonly cost: number;
  readonly first: boolean;
  /** Against an ordinary win (1). */
  readonly worth: number;
  readonly stats: PerfStats;
  /** What his hoard has paid already in the fight. */
  readonly linksPaid: number;
}

/** The win's gold: his pot for this price cut by the fight, bent by the purse's curve, as the plan the count-up shows. */
export function winGold(a: WinAsk): { readonly plan: PayoutPlan; readonly extra: number } {
  const pot = a.cost * PURSE.villainPot * a.worth;
  const full = payoutPlan(pot, a.stats);
  if (full.total <= 0) return { plan: full, extra: 0 };
  const left = Math.max(0, full.total - a.linksPaid);
  const earned = Math.ceil(a.cost * winEarned(a.bank / a.cost, left / a.cost, a.first));
  // Every row is bent alike, so the count-up still says how the fight went.
  const plan = payoutPlan((pot * earned) / full.total, a.stats);
  return { plan, extra: Math.max(-plan.base, earned - plan.total) };
}
