/** What the villain's hoard asks of the count-up (`Payout.ts`), so the hoard needs only a few lines of hooks. */

import type { PayoutPlan } from './payoutRules';

/** The spill's side: pieces go to the purse until `share` of them have gone; where its chest stands. */
export interface SpillFeed {
  release(share: number): void;
  readonly land: { readonly x: number; readonly y: number };
}

export interface PayoutLink {
  /** The villain's plain gold `total` cut by how this fight went. */
  plan(total: number): PayoutPlan;
  /** The count-up of `plan` starts now (the villain has just fallen), feeding `spill` as it counts. */
  start(plan: PayoutPlan, spill: SpillFeed): void;
}
