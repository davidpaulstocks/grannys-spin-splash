/** The Carnival's gold between plays: read when a session's first world starts, written by the shop. */

import { saveManager } from '../../../systems/SaveManager';
import { view } from '../../../utils/view';
import { rewardOn } from '../reward/rewardSwitch';
import { prizeOn } from '../verb/verbArms';
import { migrateGold } from './bankMigration';
import { CARNIVAL_ECONOMY } from './launcherEconomy.data';
import { goalLauncher, prizePrice } from './prizePrice';

/** The gold a session starts with: what was banked last time when gold buys launchers, else none. An older save's gold is first brought into today's economy, once. */
export function bankedGold(): number {
  if (!prizeOn()) return 0;
  const save = saveManager.load();
  const next = rewardOn() ? goalLauncher(save.unlockedGuns) : null;
  const m = migrateGold(save, next ? prizePrice(next, view.portrait) : null);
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
