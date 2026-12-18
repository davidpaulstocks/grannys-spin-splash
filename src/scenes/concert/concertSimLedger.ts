import { VARIANT_MULTIPLIER } from './variants/variant.data';
import type { SeatVariants } from './variants/variantRules';

/** Where simulated coins come from. */
export type IncomeSource =
  | 'base'
  | 'helpers'
  | 'shiny'
  | 'wet'
  | 'rainbow'
  | 'gold'
  | 'goldenHour'
  | 'passive'
  | 'padlock'
  | 'prize';

/** Coins earned by source. */
export type IncomeTotals = Record<IncomeSource, number>;

/** Empty totals. */
export function emptyIncome(): IncomeTotals {
  return {
    base: 0,
    helpers: 0,
    shiny: 0,
    wet: 0,
    rainbow: 0,
    gold: 0,
    goldenHour: 0,
    passive: 0,
    padlock: 0,
    prize: 0,
  };
}

/**
 * Splits one step's band income into base, helpers and the variant and golden-hour lifts.
 * `nominal` is the band's income with no multipliers, `helperMult` the helpers' multiplier and
 * `total` the (capped) income actually paid.
 */
export function splitBandIncome(
  into: IncomeTotals,
  nominal: number,
  helperMult: number,
  total: number,
  variants: SeatVariants,
  seats: number,
  goldenHour: boolean,
  seconds: number,
): void {
  const helpers = nominal * (helperMult - 1);
  const lift = Math.max(0, total - nominal - helpers);
  const weights: Partial<Record<IncomeSource, number>> = {};
  let average = 0;
  for (let seat = 0; seat < seats; seat++) {
    const kind = variants[seat];
    const mult = kind ? VARIANT_MULTIPLIER[kind] : 1;
    average += mult / Math.max(1, seats);
    if (kind) weights[kind] = (weights[kind] ?? 0) + (mult - 1) / seats;
  }
  if (goldenHour) weights.goldenHour = average;
  const sum = Object.values(weights).reduce((a, b) => a + (b ?? 0), 0);
  into.base += nominal * seconds;
  into.helpers += helpers * seconds;
  if (sum <= 0) return;
  for (const [source, weight] of Object.entries(weights) as [IncomeSource, number][]) {
    into[source] += lift * (weight / sum) * seconds;
  }
}
