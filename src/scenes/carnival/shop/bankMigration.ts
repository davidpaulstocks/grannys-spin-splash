/**
 * Saved Carnival gold brought into today's economy, once, no launcher owned touched. Pure; unit-tested.
 *
 * From before every launcher multiplied its gold (economy 1, 2026-12-23): scaled up by the coin multiple of
 * the launcher the player was saving with (the one below the next to buy), so the next launcher's bar is
 * exactly as full as it was. From before a world paid just enough (1 or 2, 2026-12-31): cut to the price of
 * the next blaster (`MIGRATED_BANK_PRICES`), never raised, so a fortune saved up in an older build does not
 * make every blaster to come a small change.
 */

import { nextLauncherId } from '../prize/prizeRules';
import { CARNIVAL_ECONOMY } from './launcherEconomy.data';
import { LADDER, coinMultiplier } from './launcherEconomy';
import { MIGRATED_BANK_PRICES } from './purse.curve.data';

/** The part of a save this reads. */
export interface GoldSave {
  readonly carnivalGold?: number;
  readonly carnivalEconomy?: number;
  readonly unlockedGuns: readonly string[];
}

/** The economy every launcher's multiple came in with. */
const MULTIPLIED = 2;

/** The multiple an older save's gold is scaled by: that of the rung below the next to buy (the top's, every launcher owned). */
export function migrationMultiple(owned: readonly string[]): number {
  const next = nextLauncherId(owned, LADDER);
  const rung = next ? LADDER.indexOf(next) - 1 : LADDER.length - 1;
  return coinMultiplier(Math.max(0, rung));
}

/** The gold and economy a save should hold now (unchanged, and `migrated` false, once it is in the current economy); `nextPrice`: what the next blaster costs (null: nothing to cut to). */
export function migrateGold(
  save: GoldSave,
  nextPrice: number | null = null,
): { gold: number; economy: number; migrated: boolean } {
  const g = save.carnivalGold ?? 0;
  const gold = Number.isFinite(g) && g > 0 ? Math.floor(g) : 0;
  const was = save.carnivalEconomy ?? 1;
  if (was >= CARNIVAL_ECONOMY) return { gold, economy: was, migrated: false };
  const scaled = was < MULTIPLIED ? Math.floor(gold * migrationMultiple(save.unlockedGuns)) : gold;
  const most = nextPrice ? Math.floor(nextPrice * MIGRATED_BANK_PRICES) : Infinity;
  return { gold: Math.min(scaled, most), economy: CARNIVAL_ECONOMY, migrated: true };
}
