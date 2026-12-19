import type { PLAYER_SKILL } from './concertEconomy.data';
import type { IncomeTotals } from './concertSimLedger';

/** Which model player to simulate. */
export type PlayerKind = keyof typeof PLAYER_SKILL;

/** What a simulated session produced. */
export interface SimResult {
  /** Seconds at which each purchase was made. */
  readonly purchaseAt: number[];
  /** What each purchase was, in step with `purchaseAt`. */
  readonly purchaseKind: Item[];
  /** Seconds from each purchase (or the start) until the next item was affordable, with the moment it became so. */
  readonly waits: { readonly at: number; readonly wait: number; readonly after: Item | 'start' }[];
  /** Seconds at which the first seat became affordable. */
  firstAffordableAt: number;
  /** Seconds at which the first new blaster was bought (Infinity if never). */
  firstBlasterAt: number;
  /** Seconds at which each Gold Record was won (prize 1 first). */
  readonly prizeAt: number[];
  /** Seconds at which each padlock was broken (the first is the player's first). */
  readonly padlockAt: number[];
  /** Seconds at which each place was restored. */
  readonly restoredAt: number[];
  /** The blaster rung held as each place was restored. */
  readonly rungAtRestore: number[];
  /** The most the bank ever held, as a multiple of the dearest item on the bar. */
  maxBankRatio: number;
  /** Seconds at which that peak happened. */
  maxBankRatioAt: number;
  /** The band's mean variant multiplier, sampled through play (seconds of play, multiplier). */
  readonly multSamples: { readonly at: number; readonly mult: number }[];
  /** Seconds at which the blaster in hand improved (a purchase or a prize), one entry per rung gained. */
  readonly blasterAt: number[];
  /** Coins earned by source in the first `INCOME_WINDOW_S` seconds of play. */
  income: IncomeTotals;
  /** The biggest total multiplier (variants, golden hour, helpers) over the nominal band seen. */
  maxStack: number;
  /** The biggest number seen: a price, a bonus, an income or the bank. */
  maxNumber: number;
}

export type Item = 'seat' | 'blaster';

export interface Offer {
  readonly kind: Item;
  readonly price: number;
}
