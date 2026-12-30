/** The pay of one hit as pure rules (unit-tested): the hit's own coins, and how any payment is scaled for the counter. */

import { afterBlow } from '../hitfeel/hitState';
import { formatCount } from '../../../utils/formatCount';
import { bandPayMul } from '../bandpower/perkState';
import { HIT_PAY } from './hitPay.data';

/** A "+N" keeps its whole digits up to this many characters ("+99,999"), then is compact ("+125K", "+3.4M"). */
const WORD_CHARS = 6;

/** What a landed splash pays at least on chain link `chain`, before scaling: the base and a step every few links. */
export function hitPay(chain: number): number {
  const links = Math.max(0, Math.floor(chain));
  const bonus = Math.min(
    HIT_PAY.chainMax,
    Math.floor(links / HIT_PAY.chainEvery) * HIT_PAY.chainStep,
  );
  return HIT_PAY.base + bonus;
}

/**
 * `gold` as the counter gains it: times the run's pay multiple, the orientation's pay share and the
 * launcher's coin multiple, to a whole coin, never under 1 for anything that pays (a small payment
 * sideways used to round to nothing while its "+N" still showed). 0 for nothing.
 */
export function scaledPay(
  gold: number,
  payMul: number,
  orientation: number,
  coinMul: number,
): number {
  if (!(gold > 0)) return 0;
  return Math.max(1, Math.round(gold * payMul * orientation * Math.max(1, coinMul) * bandPayMul()));
}

/** The text shown for a payment: what the counter gained, whole up to 99,999 then compact like the purse (nothing for nothing). */
export function payWord(paid: number): string | null {
  return paid > 0 ? `+${formatCount(paid, WORD_CHARS)}` : null;
}

/** What can show a floating word (`CarnivalFx`). */
interface Floats {
  float(x: number, y: number, str: string, colour?: string, big?: boolean): void;
}

/** Floats the "+N" of a payment that gained the counter `paid` at (x, y); nothing for nothing. */
export function floatPaid(
  fx: Floats,
  x: number,
  y: number,
  paid: number,
  colour = '#F5F2E8',
  big = false,
): void {
  const word = payWord(paid);
  if (word) afterBlow(fx, () => fx.float(x, y, word, colour, big));
}

/** The size of a number for the purse and the price tag (econ4's): 0 under a thousand, 1 thousands, 2 millions, 3 billions. */
export function magnitude(n: number): number {
  const a = Math.abs(n);
  return a >= 1e9 ? 3 : a >= 1e6 ? 2 : a >= 1e3 ? 1 : 0;
}

/** Whether going from `before` to `after` reached a bigger magnitude (the moment the number gets a punch: a pop and a gold flash). */
export function crossedMagnitude(before: number, after: number): boolean {
  return magnitude(after) > magnitude(before);
}
