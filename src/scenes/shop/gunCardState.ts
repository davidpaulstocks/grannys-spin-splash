/**
 * What the Blasters panel says about one blaster: its coin multiplier, and for one not owned its
 * price (on the button). An owned blaster has nothing to buy. Pure over the save.
 */

import { isPurchaseLocked } from '../../systems/purchaseLock';
import { canTryBlaster } from '../../systems/Rewards';
import { saveManager } from '../../systems/SaveManager';
import { adBlasterReady } from '../../ui/gunTrial';
import type { GunDef } from '../../entities/gun/gun.types';
import { gunAtLevel } from '../../entities/gun/gunLevels';
import type { UnlockManager } from '../../systems/UnlockManager';
import type { GunCardRow, GunCardState } from '../../ui/gunCardState.types';
import { formatMultiplier } from '../../utils/formatCount';

const multiplier = (n: number): string => `×${formatMultiplier(n)}`;

/** A row of plain words with nothing to count. */
function plain(text: string): GunCardRow {
  return { prefix: text, from: 0, format: () => '' };
}

/** True when blaster `gunId` is the next one up, cannot be paid for yet, and the video offer is not resting. */
function canGetByAd(gunId: string): boolean {
  return adBlasterReady() && canTryBlaster(saveManager.load(), gunId);
}

/** The card's state for gun `def` against the player's save. */
export function gunCardState(unlocks: UnlockManager, def: GunDef): GunCardState {
  const owned = unlocks.isGunUnlocked(def.id);
  const level = unlocks.getGunLevel(def.id);
  // Upgrades were removed (the owner, 2026-12-07: "very confusing... given we have so many guns"):
  // an owned blaster has nothing to buy. A level bought in an older save still counts.
  const price = owned ? null : def.cost;
  const purchaseLocked = isPurchaseLocked(saveManager.load()) || unlocks.nextGunId() !== def.id;
  return {
    gunId: def.id,
    owned,
    level,
    // Not owned: the coin multiplier alone (a coin is drawn beside it); the sentence about its jet went.
    rows: [plain(multiplier(gunAtLevel(def, owned ? level : 1).coinBoost))],
    price,
    canAfford: price !== null && unlocks.getVault() >= price && !purchaseLocked,
    purchaseLocked: !owned && purchaseLocked && price !== null && unlocks.getVault() >= price,
    progress: price === null || price <= 0 ? 1 : Math.min(1, unlocks.getVault() / price),
    canGetByAd: !owned && canGetByAd(def.id),
  };
}
