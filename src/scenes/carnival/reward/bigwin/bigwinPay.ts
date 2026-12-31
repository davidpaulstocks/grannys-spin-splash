/**
 * What a Big Win writes down, all of it at the killing blow so nothing is lost if the player leaves
 * mid-way: the friend in the album and the place freed; the gold: the villain's cut by how the fight went
 * (`payout/payoutRules.ts`), with what the padlocks still on the cage used to pay, less what his hoard has
 * paid already during the fight; and then the blaster, bought out of that bank (`shop/prizePrice.ts`),
 * owned and in her hands. A bank short of it buys nothing: the same blaster, at the same price, is the
 * next villain's.
 */

import { saveManager } from '../../../../systems/SaveManager';
import { view } from '../../../../utils/view';
import { handOver } from '../../chest/chestHandover';
import { worldNumber } from '../../jeopardy/jeopardyRules';
import { MIDDLING, payoutPlan, type PayoutPlan } from '../../payout/payoutRules';
import { hoardSeam } from '../../progress/hoard/hoardSeam';
import { keepFreed } from '../../resume';
import type { ScenePieces } from '../../sceneHosts';
import { bankGold } from '../../shop/bank';
import { LADDER, padlockGold, villainGold } from '../../shop/launcherEconomy';
import { priceAt, prizePrice } from '../../shop/prizePrice';
import { shopNextLauncher } from '../../shop/shopNext';
import { goldMultiplier } from '../../wheel/wheelState';
import { freedCount, lossesIn, withFreed } from '../../win/album';
import { starsFor } from '../../win/winRules';
import { worldPrize } from '../rewardSeam';
import { bigWinLinks } from './bigwinLinks';
import { blasterWon } from './bigwinRules';

/** Padlocks a world's cage has paid for. */
const LOCKS = 3;

/** What the padlocks not yet broken would have paid: their milestones, with no top-up toward a price (the blaster is bought here). */
export function locksOwed(a: {
  readonly next: string | null;
  readonly broken: number;
  readonly world: number;
  readonly portrait: boolean;
  readonly mul: number;
  readonly ownShots: number;
}): number {
  const { next, world, portrait, mul, ownShots } = a;
  let sum = 0;
  for (let lock = Math.max(0, a.broken); lock < LOCKS; lock++)
    // A bank past every price asks for no top-up, so this is the milestone alone.
    sum += padlockGold({
      next,
      gold: Infinity,
      world,
      portrait,
      mul,
      ownShots,
      lock,
      chest: false,
    });
  return sum;
}

export interface BigWinPay {
  readonly plan: PayoutPlan;
  /** Counted with the base: the padlocks' gold less the links' (may be below 0, never past the base). */
  readonly extra: number;
  /** The blaster on offer, and what it costs. */
  readonly offer: string | null;
  readonly price: number;
  /** The same one when it was bought (null: the bank was short, or none is left). */
  readonly blaster: string | null;
  /** The bank as the counter starts, once it has all the win's gold, and after the blaster (already in the save). */
  readonly start: number;
  readonly end: number;
  readonly left: number;
  readonly before: number;
  readonly after: number;
}

/** Commits the win for the scene `p` and returns what is to be shown. */
export function payBigWin(p: ScenePieces, placeId: string): BigWinPay {
  const s = p.state;
  const save = saveManager.load();
  const next = shopNextLauncher(save.unlockedGuns, LADDER);
  // A golden world pays double, and this is most of what it pays.
  const mul = s.coinMul * (save.wheelGoldWorld === placeId ? goldMultiplier() : 1);
  const plan = payoutPlan(villainGold(next, view.portrait, mul), bigWinLinks.stats?.() ?? MIDDLING);
  const locks = locksOwed({
    next,
    broken: p.arc()?.broken ?? 0,
    world: worldNumber(placeId) - 1,
    portrait: view.portrait,
    mul,
    ownShots: s.ownShots,
  });
  const extra = Math.max(-plan.base, locks - (hoardSeam.paid?.() ?? 0));
  const earned = plan.total + extra;
  const [start, end] = [s.gold, s.gold + earned];
  s.roundGold += earned;
  bankGold(end);
  const before = freedCount(saveManager.load());
  const offer = blasterWon(worldPrize(), save.unlockedGuns, next);
  const price = offer ? priceAt(prizePrice(offer, view.portrait), end, before === 0) : 0;
  const paid = offer && end >= price ? handOver(offer, price, end) : null;
  const blaster = paid === null ? null : offer;
  const left = paid ?? end;
  saveManager.save(withFreed(saveManager.load(), placeId, starsFor(lossesIn(placeId))));
  keepFreed(placeId);
  const after = freedCount(saveManager.load());
  return { plan, extra, offer, price, blaster, start, end, left, before, after };
}
