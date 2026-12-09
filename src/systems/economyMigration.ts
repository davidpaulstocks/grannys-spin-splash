/**
 * The economy version of a save (pure, unit-tested). Before 2026-12-08 the game paid about five
 * times as much and gave blasters away; a save made then holds coins that would buy most of the
 * ladder in a few steps (the owner, on his phone in the bowling alley: "I can afford nearly the
 * best gun"). The first time such a save is read under the new economy its bank is cut to at most
 * MIGRATED_BANK_RUNGS times the price of the next blaster it does not own (never raised), once;
 * the blasters it owns are kept. Version 3 (2026-12-09) came with the ladder's re-pricing at about
 * one blaster a place and the Drip Pistol and Garden Hose leaving it: an owner with a big bank
 * under version 2 is cut again to 1.5 times the new next rung.
 */

import { GUN_DEFS } from '../entities/gun/gun.data';
import type { SaveData } from '../types/save';

/** The economy a save is written under now. */
export const ECONOMY_VERSION = 3;
/** An older save's bank is cut to this many times the price of its next rung. */
export const MIGRATED_BANK_RUNGS = 1.5;

/** The price of the lowest blaster the save does not own, or null when it owns them all. */
export function nextRungPrice(save: Pick<SaveData, 'unlockedGuns'>): number | null {
  return GUN_DEFS.find((g) => !save.unlockedGuns.includes(g.id))?.cost ?? null;
}

/** The save under the current economy: an older one has its bank cut (never raised), then is stamped. A current one is returned as it is. */
export function migrateEconomy(save: SaveData): SaveData {
  if ((save.economyVersion ?? 0) >= ECONOMY_VERSION) return save;
  const price = nextRungPrice(save);
  const cap = price === null ? save.vault : Math.floor(price * MIGRATED_BANK_RUNGS);
  return { ...save, vault: Math.min(save.vault, cap), economyVersion: ECONOMY_VERSION };
}
