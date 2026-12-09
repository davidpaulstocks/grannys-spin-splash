/**
 * How the blasters' coin prices are worked out (pure; `gunPrices.data.ts` holds the result and a
 * test checks they agree). Rung `r` of the ladder (0-based) belongs to the first place whose
 * expected rung is at least `r`; it costs PRICE_SHARE of what one middling attempt at that place
 * pays with the rung before it (`showEconomy`), rounded to two significant figures, never lower
 * than the rung before and never more than MAX_STEP times it. The rungs past the journey (the
 * prizes) rise by an even ratio to the ladder's top.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { expectedIndex } from '../../systems/blasterNeed';
import { attemptTotal } from './showEconomy';

/** The first rungs cost this share of an attempt's pay with the rung before, so the first purchase is within reach after the Garden. */
export const PRICE_SHARE = 1.3;
/** The rungs from `LATER_PRICE_FROM` on cost this many times that attempt's pay: a rung is more than one attempt's income, so a place's climb takes a few attempts (owner, 2026-12-08: "I can afford nearly the best gun"). */
export const LATER_PRICE_SHARE = 2.4;
export const LATER_PRICE_FROM = 5;
/** No rung costs more than this many times the one before. */
export const MAX_STEP = 1.6;
/** The rungs that cost nothing: the three starters. */
export const FREE_RUNGS = 3;
/** The ladder's length and the last rung of the journey (the rest are prizes). */
export const LADDER_LENGTH = 80;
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
    const share = r >= LATER_PRICE_FROM ? laterShare : PRICE_SHARE;
    const raw = share * attemptTotal(placeOfRung(r), r - 1);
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
