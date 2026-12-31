/**
 * The seam into the shop: the chest hands its launcher over as the shop would buy it (`LauncherShop._buy`:
 * gold, owned and in her hands in one write), after the villain's fall has paid whatever was still owed
 * toward the bar's price. The price is always the bar's (the lower card's, for a pick).
 */

import { prizeWon } from '../../../systems/funnelVerb';
import { saveManager } from '../../../systems/SaveManager';
import { rarityColour } from '../../../ui/gunRarity';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ExtrasHost } from '../CarnivalExtras';
import { launcherDef } from '../launchers/launcherDefs';
import type { LauncherPrize } from '../prize/LauncherPrize';
import type { PrizeStage } from '../prize/prizeStage';
import { affordSession } from '../shop/afford/affordSession';
import { bankGold } from '../shop/bank';
import { priceOf, rarityRank } from '../shop/launcherEconomy';
import type { LauncherShop } from '../shop/LauncherShop';
import { commitPurchase } from '../shop/shopNext';
import { fallOwed } from './chestRules';
import type { Pt } from './chestSeam';

/** The coins the fall's last payment throws from the chest to the purse. */
const OWED_COINS = 10;

/** Makes `id` hers for `price` out of `gold`, saved at once. Returns the gold left, or null when nothing changed. */
export function handOver(id: string, price: number, gold: number): number | null {
  const done = commitPurchase(saveManager.load(), id, price, gold);
  if (!done) {
    console.warn(`[chest] not bought ${id} (owned, or short of ${price})`);
    return null;
  }
  affordSession.bought(false);
  saveManager.save(done.save);
  bankGold(done.gold);
  prizeWon();
  return done.gold;
}

/**
 * Buys `id` for the price of `barNext` (the launcher the bar was filling for) out of the bank, topping the
 * bank up first with what the fall still owes (coins from `at`), then shows it from `at` with `stage`
 * (none: a pick's card has already flown it to her hands). False when nothing was bought.
 */
export function chestBuy(
  h: ExtrasHost,
  shop: LauncherShop | null,
  prize: LauncherPrize,
  id: string,
  barNext: string,
  at: Pt,
  stage?: PrizeStage,
): boolean {
  const s = h.pieces.state;
  const price = priceOf(barNext, view.portrait);
  const owed = fallOwed(s.gold, price);
  if (owed > 0) {
    s.gold += owed;
    s.roundGold += owed;
    h.fx.coins(at.x, at.y, OWED_COINS, owed);
  }
  const left = handOver(id, price, s.gold);
  if (left === null) return false;
  s.gold = left;
  shop?.purse?.bought(id, price, false);
  console.info(`[chest] handed over ${id} for ${price} (fall paid ${owed})`);
  const gun = launcherDef(id);
  const colour = gun ? rarityColour(gun.rarity) : COLOUR.sunnyGold;
  prize.present(id, at, colour, rarityRank(id), stage);
  return true;
}
