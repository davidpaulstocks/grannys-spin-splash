/**
 * The coins on the map (pure, unit-tested). The owner: "coins scattered on the map far ahead of
 * where you currently are... What have you done to earn those coins? ... they look valuable, but
 * they're not." So map coins are what the places the player has passed pay out: they lie only by
 * the last few passed places (never in the pencil-sketch world ahead), at most eight at a time,
 * and together they are worth `MAP_COINS_SHARE_OF_NEXT` of the next blaster's price, so gathering
 * them is a real step toward it. A fresh set is minted after every show, win or lose, replacing
 * what was left; the set is kept in the save (`mapCoins`) so a reload never mints more.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { isPassed } from '../../systems/Journey';
import type { MapCoinSet, SaveData } from '../../types/save';

/** The most coins on the map at once. */
export const MAP_COINS_MAX = 8;
/** How many of the most recently passed places have coins by them, and how many coins by each. */
export const MAP_COIN_PLACES = 4;
export const MAP_COINS_PER_PLACE = 2;
/** A full set's combined worth, as a share of the next blaster's price (or, with every blaster owned, of the last place's show pay). */
export const MAP_COINS_SHARE_OF_NEXT = 0.2;
/** A coin's value is rounded to this many significant figures, so "+450" and "+1,200", never "+437". */
const TIDY_FIGURES = 2;

/** A number rounded to two significant figures, and never below 1. */
export function tidy(value: number): number {
  if (value < 1) return 1;
  const digits = Math.floor(Math.log10(value)) + 1;
  const step = 10 ** Math.max(0, digits - TIDY_FIGURES);
  return Math.max(1, Math.round(value / step) * step);
}

/** The ids of the places passed so far, in journey order. */
export function passedIds(save: SaveData): readonly string[] {
  return MAP_PLACES.filter((p) => isPassed(save, p.id)).map((p) => p.id);
}

/** The places that have coins by them: the last `MAP_COIN_PLACES` passed, in journey order. None when none is passed. */
export function coinAnchors(passed: readonly string[]): readonly string[] {
  return passed.slice(-MAP_COIN_PLACES);
}

/** How many coins a set holds for these anchors. */
export function coinCountFor(anchors: readonly string[]): number {
  return Math.min(MAP_COINS_MAX, anchors.length * MAP_COINS_PER_PLACE);
}

/** One coin's value: the set is `MAP_COINS_SHARE_OF_NEXT` of `basis` (the next blaster's price), split evenly and tidied. */
export function coinValueFor(basis: number, count: number): number {
  return count <= 0 ? 0 : tidy((basis * MAP_COINS_SHARE_OF_NEXT) / count);
}

/** The price of the cheapest blaster not owned, or null when every one is owned. */
export function nextBlasterPrice(save: SaveData): number | null {
  const prices = GUN_DEFS.filter((g) => !save.unlockedGuns.includes(g.id)).map((g) => g.cost);
  return prices.length === 0 ? null : Math.min(...prices);
}

/** Whether a new set is due: after every show, win or lose; never on reopening the map or coming back from another screen. */
export function newSetDue(event: 'show-ended' | 'map-opened'): boolean {
  return event === 'show-ended';
}

/**
 * The set to mint after a show: coins by the last passed places, worth a share of the next
 * blaster (or of `lastPlacePay` when every blaster is owned). It replaces whatever was left.
 */
export function mintCoinSet(save: SaveData, lastPlacePay: number): MapCoinSet {
  const anchors = coinAnchors(passedIds(save));
  const count = coinCountFor(anchors);
  const basis = nextBlasterPrice(save) ?? lastPlacePay;
  return { serial: save.mapCoins.serial + 1, count, value: coinValueFor(basis, count), taken: [] };
}

/** What taking coin number `index` does to the set (a no-op when it was already taken). */
export function takeCoin(set: MapCoinSet, index: number): MapCoinSet {
  return set.taken.includes(index) ? set : { ...set, taken: [...set.taken, index] };
}
