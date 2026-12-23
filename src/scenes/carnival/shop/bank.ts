/** The Carnival's gold between plays: read when a session's first world starts, written by the shop. */

import { saveManager } from '../../../systems/SaveManager';
import { prizeOn } from '../verb/verbArms';

/** The gold a session starts with: what was banked last time when gold buys launchers, else none. */
export function bankedGold(): number {
  if (!prizeOn()) return 0;
  const g = saveManager.load().carnivalGold ?? 0;
  return Number.isFinite(g) && g > 0 ? Math.floor(g) : 0;
}

/** Writes the gold to the save (nothing when it is already there). */
export function bankGold(gold: number): void {
  const save = saveManager.load();
  const g = Math.max(0, Math.floor(gold));
  if (save.carnivalGold === g) return;
  saveManager.save({ ...save, carnivalGold: g });
}
