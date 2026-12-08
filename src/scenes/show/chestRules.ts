/**
 * What a show's chest holds and how it is given (no Phaser, so it is unit-tested): the next
 * blaster up the ladder that the player does not own, or, when they own every blaster, ten
 * full-band pay ticks of coins. Granting goes through UnlockManager and tells the funnel.
 */

import { GUN_DEFS } from '../../entities/gun/gun.data';
import type { GunDef } from '../../entities/gun/gun.types';
import type { WorldDef } from '../../entities/world/world.types';
import { chestOpened } from '../../systems/funnel';
import { nextReward } from '../../systems/Rewards';
import type { SaveManager } from '../../systems/SaveManager';
import { UnlockManager } from '../../systems/UnlockManager';
import type { SaveData } from '../../types/save';
import { chestCoins, fullBand } from './showRules';

/** What a chest holds. */
export type ChestPrize =
  | { readonly kind: 'blaster'; readonly gun: GunDef }
  | { readonly kind: 'coins'; readonly amount: number };

/** What a restored `world`'s chest holds, for a save: the next blaster the player lacks, else coins. */
export function chestPrize(save: SaveData, world: WorldDef, coinBoost: number): ChestPrize {
  const next = nextReward(save);
  const gun = next ? GUN_DEFS.find((g) => g.id === next.id) : undefined;
  return gun
    ? { kind: 'blaster', gun }
    : { kind: 'coins', amount: chestCoins(fullBand(world), coinBoost) };
}

/** Puts the prize in the save: a blaster is added for free and equipped, coins go in the bank. The funnel is told. */
export function grantChestPrize(saves: SaveManager, placeId: string, prize: ChestPrize): void {
  if (prize.kind === 'blaster') {
    const unlocks = new UnlockManager(saves);
    unlocks.grantGun(prize.gun.id);
    unlocks.selectGun(prize.gun.id);
  } else {
    const save = saves.load();
    saves.save({ ...save, vault: save.vault + prize.amount });
  }
  chestOpened(placeId, prize.kind);
}
