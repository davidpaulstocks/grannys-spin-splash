/** How the Desert's caravan crosses, its hot air wavers and a ring spreads on the pool: pure, unit-tested. */

import { LIFE } from './desert.data';

export interface Camel {
  /** -1 (off the left) to 1 (off the right), a little past each. */
  readonly across: number;
  /** How far it is lifted by its stride, a share of its height. */
  readonly up: number;
  readonly step: 0 | 1;
}

/** Camel `i` of the string, `t` seconds after the first one set out. */
export function camelAt(i: number, t: number): Camel {
  const { crossS, gap, bob, hz } = LIFE.caravan;
  const beat = t * hz + i * 0.37;
  return {
    across: -1.15 + (2.3 * t) / crossS - i * gap,
    up: Math.abs(Math.sin(beat * Math.PI)) * bob,
    step: Math.floor(beat) % 2 ? 1 : 0,
  };
}

/** The last camel is off the far side. */
export const crossed = (t: number): boolean => camelAt(LIFE.caravan.camels - 1, t).across > 1.15;

/** A ring `t` (0 to 1) of its way: how wide, and how clear. */
export const ringAt = (t: number): { readonly size: number; readonly alpha: number } => ({
  size: 0.15 + 0.85 * Math.sqrt(Math.min(1, Math.max(0, t))),
  alpha: Math.max(0, 1 - t) * 0.9,
});

/** The hot air at `t` seconds: how far its streaks have slid, how tall it stands and how clear it is. */
export const shimmerAt = (t: number): { readonly slide: number; readonly tall: number; readonly alpha: number } => ({
  slide: (t * 0.035 + Math.sin(t * 1.3) * 0.01) % 1,
  tall: 1 + Math.sin(t * 2.6) * 0.12 + Math.sin(t * 4.1) * 0.06,
  alpha: LIFE.shimmer.alpha * (0.8 + 0.2 * Math.sin(t * 1.9)),
});
