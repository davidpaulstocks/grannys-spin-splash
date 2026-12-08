/** The timing and numbers of the coin pour (pure, unit-tested): how many coins, how fast, and what the counter shows part-way. */

/** Never fewer, never more coins than these, however the price reads. */
const MIN_COINS = 16;
const MAX_COINS = 28;
/** One coin leaves the counter this often, ms; each flies this long and arcs this high, px. */
const COIN_GAP_MS = 56;
const COIN_FLIGHT_MS = 520;
const COIN_LIFT_PX = 120;
/** A cash-register chime every this many coins. */
const CHIME_EVERY = 4;

/** The shape of one pour. */
export interface PourPlan {
  readonly coins: number;
  readonly gapMs: number;
  readonly flightMs: number;
  readonly lift: number;
  readonly chimeEvery: number;
  /** How long the counter takes to drain: from the first coin leaving to the last. */
  readonly totalMs: number;
}

/** The pour for a purchase of `price`: more coins for a bigger spend, within a range. */
export function coinPourPlan(price: number): PourPlan {
  const digits = Math.max(1, Math.floor(Math.log10(Math.max(1, price))) + 1);
  const coins = Math.min(MAX_COINS, Math.max(MIN_COINS, digits * 3));
  return {
    coins,
    gapMs: COIN_GAP_MS,
    flightMs: COIN_FLIGHT_MS,
    lift: COIN_LIFT_PX,
    chimeEvery: CHIME_EVERY,
    totalMs: coins * COIN_GAP_MS,
  };
}

/** The number the counter shows `t` (0 to 1) of the way through the drain: from `have` down to `have - price`, never below 0. */
export function drainedValue(have: number, price: number, t: number): number {
  const share = Math.min(1, Math.max(0, t));
  return Math.max(0, Math.round(have - price * share));
}
