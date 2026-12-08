/**
 * What a show's chest holds and how it is given (no Phaser, so it is unit-tested): a pile of coins,
 * about a third of what a middling show at the place pays (`chestCoinsFor`). A chest no longer
 * gives a blaster (owner, 2026-12-08): blasters are bought, so the chest is what makes the
 * first passing of a place a spend moment. Granting goes through the save and tells the funnel.
 */

import { chestOpened } from '../../systems/funnel';
import { expectedIndex } from '../../systems/blasterNeed';
import type { SaveManager } from '../../systems/SaveManager';
import { attemptTotal } from './showEconomy';

/** The chest holds this share of what a middling show at the place pays with the blaster it expects. */
export const CHEST_SHARE = 1 / 3;
/** Chests are rounded to this many significant figures. */
const CHEST_FIGURES = 2;

/** `value` to `CHEST_FIGURES` significant digits. */
function tidy(value: number): number {
  if (value <= 0) return 0;
  const magnitude = 10 ** (Math.floor(Math.log10(value)) - CHEST_FIGURES + 1);
  return Math.round(value / magnitude) * magnitude;
}

/** The coins the chest of the place at journey position `placeIndex` holds. */
export function chestCoinsFor(placeIndex: number): number {
  if (placeIndex < 0) return 0;
  return tidy(attemptTotal(placeIndex, expectedIndex(placeIndex)) * CHEST_SHARE);
}

/** Puts the chest's coins in the bank. The funnel is told. */
export function grantChestCoins(saves: SaveManager, placeId: string, amount: number): void {
  const save = saves.load();
  saves.save({ ...save, vault: save.vault + amount });
  chestOpened(placeId, 'coins');
}
