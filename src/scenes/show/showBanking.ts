/**
 * Banking a finished show (no Phaser): the save records its stars and coins, a first passing of the
 * place opens the chest (coins), and what the end card offers is worked out from the bank that
 * results. Pure over the save manager, so it is unit-tested.
 */

import { placeIndexOf } from '../../systems/blasterNeed';
import { isPassed, placeStars, recordShow, type ShowRecord } from '../../systems/Journey';
import { unlockAfterShow } from '../../systems/purchaseLock';
import { nextReward, type NextReward } from '../../systems/Rewards';
import type { SaveManager } from '../../systems/SaveManager';
import { mintCoinSet } from '../map/mapCoinRules';
import { expectedIndex } from '../../systems/blasterNeed';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { chestCoinsFor, grantChestCoins } from './chestRules';
import { attemptTotal } from './showEconomy';
import { ACT_COUNT } from './showRules';

/** What a finished show is banked from. */
export interface BankInput {
  readonly worldId: string;
  /** Acts completed, 0 to 3. */
  readonly stars: number;
  /** The coins this show has earned that are not in the save yet. */
  readonly coins: number;
}

/** What banking decided. */
export interface BankedShow {
  readonly record: ShowRecord;
  readonly stars: number;
  /** The place is passed (by this show or before). Otherwise the card says "Almost!". */
  readonly passed: boolean;
  readonly almost: boolean;
  /** The chest's coins, 0 when this show did not pass the place for the first time. */
  readonly chest: number;
  /** The bandleader was freed by this show: the first time all three acts are won in the place. */
  readonly freedNow: boolean;
  /** The bank before this show paid in. */
  readonly bankBefore: number;
  /** The next blaster up the ladder, offered after an "Almost!" and on any card when it can be bought. */
  readonly offer: NextReward | undefined;
}

/** Banks the show and returns what the end card needs. */
export function bankShow(saves: SaveManager, input: BankInput): BankedShow {
  // A show finished (win or Almost!) lifts the one-blaster-a-show lock.
  saves.save(unlockAfterShow(saves.load()));
  const before = placeStars(saves.load(), input.worldId);
  const bankBefore = saves.load().vault;
  const record = recordShow(saves.load(), input.worldId, input.stars, input.coins);
  saves.save(record.save);
  const placeIndex = placeIndexOf(input.worldId);
  const chest = record.passed && placeIndex >= 0 ? chestCoinsFor(placeIndex) : 0;
  if (chest > 0) grantChestCoins(saves, input.worldId, chest);
  // A fresh set of coins for the map after every show, win or lose: what was left is replaced, never added to.
  const lastIndex = MAP_PLACES.length - 1;
  const afterChest = saves.load();
  saves.save({
    ...afterChest,
    mapCoins: mintCoinSet(afterChest, attemptTotal(lastIndex, expectedIndex(lastIndex))),
  });
  const passed = isPassed(record.save, input.worldId);
  const almost = !passed;
  const next = nextReward(saves.load());
  return {
    record,
    stars: input.stars,
    passed,
    almost,
    chest,
    freedNow: before < ACT_COUNT && input.stars >= ACT_COUNT,
    bankBefore,
    // A win never offers BUY on the card: the blaster is offered on the map, after the climax.
    offer: next && almost ? next : undefined,
  };
}
