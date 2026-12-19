/**
 * The treasure chest at the end of each place (pure, unit-tested). It gives the next blaster on the
 * ladder that is not yet owned (the same rung a paid purchase would take, so the two never
 * conflict), equipped at once; with no blaster left, or when a paid blaster was bought less than a
 * pause ago (so two reveals never land back to back), it gives a lump of coins instead.
 */

import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import type { SaveData } from '../../../types/save';
import { pauseLeftMs } from '../blasterPause';
import { padlockBonus } from '../concertEconomy';
import { CHEST_COIN_SHARE } from './placeChest.data';

export type ChestContents =
  | { readonly kind: 'blaster'; readonly gunId: string }
  | { readonly kind: 'coins'; readonly coins: number };

/** The next blaster up the ladder not yet owned, or null when every one is. */
export function nextUnownedBlaster(save: SaveData): string | null {
  return GUN_DEFS.find((g) => !save.unlockedGuns.includes(g.id))?.id ?? null;
}

/** Coins a coin chest pays after `placeId`: a share of the next place's first padlock bonus (the last place's own when none follows). */
export function chestCoins(placeId: string): number {
  const index = Math.max(
    0,
    MAP_PLACES.findIndex((p) => p.id === placeId),
  );
  const next = Math.min(MAP_PLACES.length - 1, index + 1);
  return Math.max(1, Math.round(padlockBonus(next, 0) * CHEST_COIN_SHARE));
}

/** True when the chest of `placeId` has not been opened yet. */
export function chestDue(save: SaveData, placeId: string): boolean {
  return !(save.chestsOpened ?? []).includes(placeId);
}

/** What the chest of `placeId` holds now; `sinceBoughtMs` is the time since the last blaster bought with coins (null when none this page). */
export function chestContents(
  save: SaveData,
  placeId: string,
  sinceBoughtMs: number | null,
): ChestContents {
  const gunId = nextUnownedBlaster(save);
  if (gunId === null || pauseLeftMs(sinceBoughtMs) > 0) {
    return { kind: 'coins', coins: chestCoins(placeId) };
  }
  return { kind: 'blaster', gunId };
}

/** The save with the chest of `placeId` opened: its blaster owned and equipped, or its coins banked. */
export function applyChest(save: SaveData, placeId: string, held: ChestContents): SaveData {
  const opened = { chestsOpened: [...(save.chestsOpened ?? []), placeId] };
  if (held.kind === 'coins') return { ...save, ...opened, vault: save.vault + held.coins };
  return {
    ...save,
    ...opened,
    unlockedGuns: save.unlockedGuns.includes(held.gunId)
      ? save.unlockedGuns
      : [...save.unlockedGuns, held.gunId],
    selectedGunId: held.gunId,
  };
}
