/**
 * How the blasters' coin prices are worked out (pure; `gunPrices.data.ts` holds the result and a
 * test checks they agree). Rung `r` of the ladder (0-based) belongs to the place of that number
 * (a place asks for one new blaster); it costs a share of what one show at the place BEFORE it
 * pays with the rung before (`showEconomy`: the show a player replays while saving up), rounded
 * to two significant figures, never lower than the rung before and never more than MAX_STEP times
 * it. The rungs past the journey (the prizes) rise by an even ratio to the ladder's top.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { expectedIndex } from '../../systems/blasterNeed';
import { attemptTotal } from './showEconomy';

/**
 * A rung costs this many times what one middling show at the place before it pays with the rung
 * before it (the show a player replays while saving up), for the first rungs by rung number, then
 * `LATER_PRICE_SHARE`. The first new blasters are cheap and quick (the owner's son loved saving for
 * them: the first is affordable after the Garden alone); from the fourth a rung is about three
 * middling shows of income at its place, counting the map coins that come with each show and the
 * replays of passed places (owner, 2026-12-09: "the old grind of saving for a blaster is gone").
 */
export const EARLY_PRICE_SHARES: readonly number[] = [0, 1.0, 2.0, 4.0];
export const LATER_PRICE_SHARE = 10;
export const LATER_PRICE_FROM = EARLY_PRICE_SHARES.length;
/** The share of a show's pay that rung `rung` costs. */
export function priceShare(rung: number, laterShare: number = LATER_PRICE_SHARE): number {
  return EARLY_PRICE_SHARES[rung] ?? laterShare;
}

/** No rung costs more than this many times the one before. */
export const MAX_STEP = 2;
/** The rungs that cost nothing: the starter. */
export const FREE_RUNGS = 1;
/** The ladder's length and the last rung of the journey (the rest are prizes). */
export const LADDER_LENGTH = 78;
/** The most the last blaster costs, unless the journey's own curve passes it. */
export const LADDER_TOP = 5_000_000;
const SIGNIFICANT = 2;

/** `value` to `digits` significant digits. */
export function roundSignificant(value: number, digits: number = SIGNIFICANT): number {
  if (value <= 0) return 0;
  const magnitude = 10 ** (Math.floor(Math.log10(value)) - digits + 1);
  return Math.round(value / magnitude) * magnitude;
}

/** The journey position of the place whose climb includes rung `rung`. */
export function placeOfRung(rung: number): number {
  for (let p = 0; p < MAP_PLACES.length; p++) if (expectedIndex(p) >= rung) return p;
  return MAP_PLACES.length - 1;
}

/** Every rung's price, 0-based. */
export function ladderPrices(laterShare: number = LATER_PRICE_SHARE): number[] {
  const prices: number[] = [];
  const last = expectedIndex(MAP_PLACES.length - 1);
  for (let r = 0; r <= last; r++) {
    if (r < FREE_RUNGS) {
      prices.push(0);
      continue;
    }
    const share = priceShare(r, laterShare);
    const raw = share * attemptTotal(placeOfRung(r) - 1, r - 1);
    const before = prices[r - 1] ?? 0;
    const capped = before > 0 ? Math.min(raw, before * MAX_STEP) : raw;
    prices.push(Math.max(before, roundSignificant(capped)));
  }
  const from = prices[last] ?? 0;
  const top = Math.max(LADDER_TOP, from);
  const prizes = LADDER_LENGTH - 1 - last;
  const ratio = (top / from) ** (1 / prizes);
  for (let i = 1; i <= prizes; i++) {
    prices.push(Math.max(prices[prices.length - 1] ?? 0, roundSignificant(from * ratio ** i)));
  }
  return prices;
}
