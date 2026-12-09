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

/** The save just after a purchase: buying is locked until a show has been finished, and the lock is not armed yet. */
export function lockAfterPurchase(save: SaveData): SaveData {
  return { ...save, purchaseLockShows: PURCHASE_LOCK_SHOWS, purchaseLockArmed: false };
}

/** True while the blaster just bought has not yet been taken into a show (the lock is held and unarmed). */
export function isFreshPurchase(
  save: Pick<SaveData, 'purchaseLockShows' | 'purchaseLockArmed'>,
): boolean {
  return isPurchaseLocked(save) && save.purchaseLockArmed !== true;
}

/**
 * A show has begun with the blaster in hand: the lock is armed, so the show that now ends counts.
 * (Owner, 2026-12-09: a blaster bought as one show ended, or on the map before the next, was
 * offered another on arrival; the show that had just ended must not clear the lock.)
 */
export function armPurchaseLock(save: SaveData): SaveData {
  return isPurchaseLocked(save) && save.purchaseLockArmed !== true
    ? { ...save, purchaseLockArmed: true }
    : save;
}

/** The save after a show has been finished (win or Almost!): an armed lock counts down, never below 0; an unarmed one (no show was started since the purchase) holds. */
export function unlockAfterShow(save: SaveData): SaveData {
  if (!isPurchaseLocked(save) || save.purchaseLockArmed !== true) return save;
  const left = Math.max(0, (save.purchaseLockShows ?? 0) - 1);
  return { ...save, purchaseLockShows: left, purchaseLockArmed: false };
}
