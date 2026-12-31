/**
 * What a Big Win writes down, all of it at the killing blow so nothing is lost if the player leaves
 * mid-way: the friend in the album and the place freed; the gold: a share of the price of the blaster he
 * holds, cut by how the fight went (`payout/payoutRules.ts`) and bent so that a bank ends just past that price
 * (`shop/purseCurve.ts`), less what his hoard has paid already during the fight; and then the blaster, bought out of that bank (`shop/prizePrice.ts`),
 * owned and in her hands. A bank short of it buys nothing: the same blaster, at the same price, is the
 * next villain's.
 */

import { saveManager } from '../../../../systems/SaveManager';
import { view } from '../../../../utils/view';
import { handOver } from '../../chest/chestHandover';
import { worldNumber } from '../../jeopardy/jeopardyRules';
import { MIDDLING, type PayoutPlan } from '../../payout/payoutRules';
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
import { winGold } from './winGold';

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

/** What this win is worth against an ordinary one (1): double in a golden world, less for padlocks that have paid already or for a player who never threw. */
function worthOf(p: ScenePieces, placeId: string, next: string | null, mul: number): number {
  const { coinMul, ownShots } = p.state;
  const portrait = view.portrait;
  const lock = { next, world: worldNumber(placeId) - 1, portrait };
  const here = locksOwed({ ...lock, broken: p.arc()?.broken ?? 0, mul, ownShots });
  const whole = locksOwed({ ...lock, broken: 0, mul: coinMul, ownShots: 1 });
  const full = villainGold(next, portrait, coinMul) + whole;
  return full > 0 ? (villainGold(next, portrait, mul) + here) / full : 0;
}

export interface BigWinPay {
  readonly plan: PayoutPlan;
  /** Counted with the base: a coin or two of rounding, less the hoard's links (may be below 0, never past the base). */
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
  const offer = blasterWon(worldPrize(), save.unlockedGuns, next);
  const cost = offer ? prizePrice(offer, view.portrait) : 0;
  const first = freedCount(save) === 0;
  const { plan, extra } = winGold({
    bank: s.gold,
    cost,
    first,
    worth: worthOf(p, placeId, next, mul),
    stats: bigWinLinks.stats?.() ?? MIDDLING,
    linksPaid: hoardSeam.paid?.() ?? 0,
  });
  const earned = plan.total + extra;
  const [start, end] = [s.gold, s.gold + earned];
  s.roundGold += earned;
  bankGold(end);
  const before = freedCount(saveManager.load());
  const price = offer ? priceAt(cost, end, first) : 0;
  const paid = offer && end >= price ? handOver(offer, price, end) : null;
  const blaster = paid === null ? null : offer;
  const left = paid ?? end;
  saveManager.save(withFreed(saveManager.load(), placeId, starsFor(lossesIn(placeId))));
  keepFreed(placeId);
  const after = freedCount(saveManager.load());
  console.info(
    `[prize] ${placeId} start=${Math.floor(start)} end=${Math.floor(end)} price=${price} left=${Math.floor(left)} bought=${blaster ?? '-'}`,
  );
  return { plan, extra, offer, price, blaster, start, end, left, before, after };
}
