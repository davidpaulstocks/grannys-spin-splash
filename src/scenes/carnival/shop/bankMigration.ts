/**
 * Saved Carnival gold from before every launcher multiplied its gold (2026-12-23) is scaled up once, by
 * the coin multiple of the launcher the player was saving with (the one below the next to buy), so the
 * next launcher's bar is exactly as full as it was. No launcher owned is touched. Pure; unit-tested.
 */

import { nextLauncherId } from '../prize/prizeRules';
import { CARNIVAL_ECONOMY } from './launcherEconomy.data';
import { LADDER, coinMultiplier } from './launcherEconomy';

/** The part of a save this reads. */
export interface GoldSave {
  readonly carnivalGold?: number;
  readonly carnivalEconomy?: number;
  readonly unlockedGuns: readonly string[];
}

/** The multiple an older save's gold is scaled by: that of the rung below the next to buy (the top's, every launcher owned). */
export function migrationMultiple(owned: readonly string[]): number {
  const next = nextLauncherId(owned, LADDER);
  const rung = next ? LADDER.indexOf(next) - 1 : LADDER.length - 1;
  return coinMultiplier(Math.max(0, rung));
}

/** The gold and economy a save should hold now (unchanged, and `migrated` false, once it is in the current economy). */
export function migrateGold(save: GoldSave): { gold: number; economy: number; migrated: boolean } {
  const g = save.carnivalGold ?? 0;
  const gold = Number.isFinite(g) && g > 0 ? Math.floor(g) : 0;
  if ((save.carnivalEconomy ?? 1) >= CARNIVAL_ECONOMY)
    return { gold, economy: save.carnivalEconomy ?? CARNIVAL_ECONOMY, migrated: false };
  return {
    gold: Math.floor(gold * migrationMultiple(save.unlockedGuns)),
    economy: CARNIVAL_ECONOMY,
    migrated: true,
  };
}
