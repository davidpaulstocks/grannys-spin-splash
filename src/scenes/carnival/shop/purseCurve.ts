/**
 * The purse as pure rules (unit-tested, `tests/unit/purseCurve.test.ts` and `purseJourney.test.ts`): what a
 * world's play and its villain really add to the bank, in prices of the blaster he holds. Play fills the
 * bank quickly at first and ever more slowly, never to the price by itself; the villain's gold takes it just
 * past the price; and what is over the price bends, so a very good player keeps a little more and never a fortune.
 */

import { PURSE } from './purse.curve.data';

/** How much play may add in a world begun with `from` prices in the bank. */
export function playRoom(from: number): number {
  const least = from < 1 ? PURSE.roomMin : PURSE.roomMinFull;
  return Math.min(PURSE.roomMax, Math.max(least, PURSE.playTop - from));
}

/** What `raw` prices' worth of play has added to the bank, in prices, in a world begun with `from`. */
export function playEarned(raw: number, from: number, first: boolean): number {
  const half = first ? PURSE.halfFirst : PURSE.halfLater;
  const u = Math.max(0, raw);
  return (playRoom(from) * u) / (u + half);
}

/**
 * What a win worth `pot` prices adds to a bank of `bank` prices: all of it up to the price, bent above it.
 * A bank that comes out nearly there, or any on a player's first win (`first`), is taken just over the price.
 */
export function winEarned(bank: number, pot: number, first: boolean): number {
  const want = Math.max(0, pot);
  const under = Math.min(want, Math.max(0, 1 - bank));
  const over = want - under;
  const s = PURSE.surplusMax;
  const already = Math.max(0, bank - 1);
  const earned = under + ((over * s) / (over + s)) * (s / (s + already));
  const short = PURSE.justOver - bank;
  return first || bank + earned >= PURSE.nearly ? Math.max(earned, short) : earned;
}
