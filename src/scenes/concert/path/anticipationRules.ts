/**
 * What the road ahead promises on the tour bus (pure, unit-tested): a mystery chest stands on the
 * road when the next Gold Record is only a town or less away, and the bus's "N more" says how many
 * padlocks remain. A chest that can be opened now is the real one, so no mystery stands beside it.
 */

import { PADLOCKS } from '../concert.data';
import type { BusPlan } from '../busRules';

/** What the ride shows ahead of the bus. */
export interface AheadPlan {
  /** A "?" chest with sparkles stands on the road (the prize is near but not yet earned). */
  readonly mystery: boolean;
  /** One padlock to go: the pill pulses and the chest sparkles more. */
  readonly oneMore: boolean;
}

/** The mystery shows when no real chest is on the road and the next prize is within the next town's padlocks. */
export function aheadPlan(plan: BusPlan): AheadPlan {
  return {
    mystery: !plan.chest && plan.toGo >= 1 && plan.toGo <= PADLOCKS,
    oneMore: plan.toGo === 1,
  };
}
