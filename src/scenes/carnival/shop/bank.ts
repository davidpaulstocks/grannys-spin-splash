/** The Carnival's gold between plays: read when a session's first world starts, written by the shop. */

import { saveManager } from '../../../systems/SaveManager';
import { prizeOn } from '../verb/verbArms';
import { migrateGold } from './bankMigration';
import { CARNIVAL_ECONOMY } from './launcherEconomy.data';

/** The gold a session starts with: what was banked last time when gold buys launchers, else none. An older save's gold is first scaled into today's economy, once. */
export function bankedGold(): number {
  if (!prizeOn()) return 0;
  const save = saveManager.load();
  const m = migrateGold(save);
  if (m.migrated) saveManager.save({ ...save, carnivalGold: m.gold, carnivalEconomy: m.economy });
  return m.gold;
}

/** Writes the gold to the save (nothing when it is already there), in today's economy. */
export function bankGold(gold: number): void {
  const save = saveManager.load();
  const g = Math.max(0, Math.floor(gold));
  if (save.carnivalGold === g && save.carnivalEconomy === CARNIVAL_ECONOMY) return;
  saveManager.save({ ...save, carnivalGold: g, carnivalEconomy: CARNIVAL_ECONOMY });
}
