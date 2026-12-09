/**
 * At most one blaster is bought per show (the owner, 2026-12-09: "too many guns won at once after
 * each place"). A purchase (or a rewarded grant) locks buying; the next show finished, won or
 * "Almost!", lifts the lock. Pure over the save so it is unit-tested; `UnlockManager` enforces it.
 */

import type { SaveData } from '../types/save';

/** Shows that must be finished after a purchase before the next one may be made. */
export const PURCHASE_LOCK_SHOWS = 1;

/** True while buying is locked. An older save has no field and reads as unlocked. */
export function isPurchaseLocked(save: Pick<SaveData, 'purchaseLockShows'>): boolean {
  return (save.purchaseLockShows ?? 0) > 0;
}

/** The save just after a purchase: buying is locked until a show has been finished. */
export function lockAfterPurchase(save: SaveData): SaveData {
  return { ...save, purchaseLockShows: PURCHASE_LOCK_SHOWS };
}

/** The save after a show has been finished (win or Almost!): the lock counts down, never below 0. */
export function unlockAfterShow(save: SaveData): SaveData {
  const left = Math.max(0, (save.purchaseLockShows ?? 0) - 1);
  return left === (save.purchaseLockShows ?? 0) ? save : { ...save, purchaseLockShows: left };
}
