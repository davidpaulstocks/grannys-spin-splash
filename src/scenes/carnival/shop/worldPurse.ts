/** The purse's curve over a world being played: every payment of play goes through here on its way to the counter. */

import { view } from '../../../utils/view';
import type { CarnivalState } from '../carnivalState';
import { RUNGS_PER_WORLD } from '../reward/reward.data';
import { rewardOn } from '../reward/rewardSwitch';
import { worldPrize } from '../reward/rewardSeam';
import { LADDER } from './launcherEconomy';
import { prizePrice } from './prizePrice';
import { playEarned } from './purseCurve';

/** Whether `id` is the first world's blaster. */
const isFirstPrize = (id: string): boolean => LADDER.indexOf(id) <= RUNGS_PER_WORLD;

/** What the counter gains for `gold` of play (at least one coin). As it is with the new win off, or with every blaster owned. */
export function pursePay(s: CarnivalState, gold: number): number {
  const id = gold > 0 && rewardOn() ? worldPrize() : null;
  const price = id ? prizePrice(id, view.portrait) : 0;
  if (!id || price <= 0) return gold;
  if (s.purseFrom < 0) s.purseFrom = s.gold / price;
  const first = isFirstPrize(id);
  const was = playEarned(s.purseRaw, s.purseFrom, first);
  s.purseRaw += gold / price;
  // Part coins are carried over, and so is what the one-coin least gave too much.
  const owed = (playEarned(s.purseRaw, s.purseFrom, first) - was) * price + s.purseCarry;
  const paid = Math.max(1, Math.round(owed));
  s.purseCarry = owed - paid;
  return paid;
}
