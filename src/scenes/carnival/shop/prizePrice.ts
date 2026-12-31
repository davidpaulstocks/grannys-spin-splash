/**
 * What the one blaster a world costs (the owner, 2026-12-31: "the whole point is that you're spending the
 * money on the blasters"). It is bought at the killing blow with the gold in the bank, and only it is
 * charged: the rungs it passes are owned with it for nothing. Its price is the ladder's own, but never more
 * than `PRIZE_SHARE` of what a middling world pays with the launcher held while saving: the ladder was
 * priced for one rung at a time, and three rungs a world soon cost more than a world earns.
 * Pure over the ladder (unit-tested, `tests/unit/prizePrice.test.ts`).
 */

import { worldPrize } from '../reward/rewardSeam';
import { RUNGS_PER_WORLD } from '../reward/reward.data';
import { rewardOn } from '../reward/rewardSwitch';
import { coinMultiplier, LADDER, launcherPrices, priceOf, roundTo } from './launcherEconomy';
import {
  CASUAL_SECOND,
  incomeOf,
  MILESTONE,
  OPENING_WORLDS,
  PLAYERS,
  PORTRAIT_PRICE,
  WORLD_BEATS,
  type Player,
} from './launcherEconomy.data';
import { shopNextLauncher } from './shopNext';

/** The most a prize costs, as a share of a middling world's whole pay: the rest is what a good player keeps. */
export const PRIZE_SHARE = 0.8;

/** All `player` earns in the world at journey index `world`, sideways, at coin multiple `mul`: the play's gold, the padlocks' and the villain's. */
export function worldPay(player: Player, world: number, mul = 1): number {
  const p = PLAYERS[player];
  const seconds = world < OPENING_WORLDS ? p.openingS : p.worldS;
  const bursts = WORLD_BEATS.padlocks.length * MILESTONE.padlockS + MILESTONE.villainS;
  return (incomeOf(p) * seconds + bursts * CASUAL_SECOND) * mul;
}

/** What launcher `id` costs as a world's prize (0 for the starter or one not on the ladder), upright when `portrait`. It hangs on the launcher alone, so a goal missed costs the same next time. */
export function prizePrice(id: string, portrait = false): number {
  const rung = LADDER.indexOf(id);
  if (rung <= 0) return 0;
  const held = Math.max(0, rung - RUNGS_PER_WORLD);
  const world = Math.floor(held / RUNGS_PER_WORLD);
  const cap = PRIZE_SHARE * worldPay('casual', world, coinMultiplier(held));
  const price = roundTo(Math.min(launcherPrices()[rung] ?? 0, cap));
  return portrait ? roundTo(price * PORTRAIT_PRICE) : price;
}

/** What is charged at a win with `bank` gold: the price, but a player's very first prize never costs more than there is. */
export function priceAt(price: number, bank: number, first: boolean): number {
  return first ? Math.min(price, Math.max(0, Math.floor(bank))) : price;
}

/** The launcher the gold is being saved for: the villain's, or with the new win off the shop's next. */
export function goalLauncher(owned: readonly string[]): string | null {
  return worldPrize() ?? shopNextLauncher(owned, LADDER);
}

/** What `id` costs now, by whichever way launchers are bought. */
export function goalPrice(id: string, portrait: boolean): number {
  return rewardOn() ? prizePrice(id, portrait) : priceOf(id, portrait);
}
