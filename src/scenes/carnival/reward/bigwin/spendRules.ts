/** The stream of coins from the counter into the blaster, as a matter of time alone (no Phaser, unit-tested). */

import { clamp01, mix } from './bigwinRules';

/** Coins in the stream. */
export const SPEND_COINS = { full: 16, lite: 7 } as const;
/** Each coin flies for this share of the whole pour, over an arc this high. */
const FLIGHT = { share: 0.5, arcPx: 70, fanPx: 46 } as const;

export interface CoinSpot {
  readonly x: number;
  readonly y: number;
  readonly rot: number;
  readonly on: boolean;
  readonly landed: boolean;
}

/** Coin `i` of `n`, `ms` into a pour of `spanMs`: they leave one after another and the last lands as it ends. */
export function coinSpot(
  ms: number,
  i: number,
  n: number,
  spanMs: number,
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
): CoinSpot {
  const flight = spanMs * FLIGHT.share;
  const leaves = n <= 1 ? 0 : (i / (n - 1)) * (spanMs - flight);
  const k = clamp01((ms - leaves) / flight);
  const bow = Math.sin(k * Math.PI);
  const side = ((i * 3) % 5) / 2 - 1;
  return {
    x: mix(from.x, to.x, k * k) + side * FLIGHT.fanPx * bow,
    y: mix(from.y, to.y, k * k) - FLIGHT.arcPx * bow * (0.4 + ((i * 2) % 3) / 3),
    rot: k * 5 + i,
    on: ms >= leaves && k < 1,
    landed: k >= 1,
  };
}
