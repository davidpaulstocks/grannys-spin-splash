/** First-25-seconds momentum rules (pure, unit-tested): numbers in momentum.data.ts. */

import { GIFT, LAST_GLOW } from './momentum.data';

/** The third padlock glows once the second has broken and the cage is still shut. */
export function lastPadlockGlows(padlocks: number, caged: boolean, leaving: boolean): boolean {
  return padlocks === 2 && caged && !leaving;
}

/**
 * How bright the last padlock's glow is at `nowMs`: it pulses, and sits higher the nearer the band
 * is to whole (`seated` of `total` chairs).
 */
export function lastPadlockAlpha(nowMs: number, seated: number, total: number): number {
  const progress = total > 0 ? Math.min(1, Math.max(0, seated / total)) : 0;
  const wave = 0.5 + 0.5 * Math.sin((nowMs / LAST_GLOW.pulseMs) * Math.PI * 2);
  const top = LAST_GLOW.alphaLow + (LAST_GLOW.alphaHigh - LAST_GLOW.alphaLow) * progress;
  return LAST_GLOW.alphaLow + (top - LAST_GLOW.alphaLow) * wave;
}

/** The glow's scale pulse (1 plus a little), in step with its brightness. */
export function lastPadlockScale(nowMs: number): number {
  return 1 + LAST_GLOW.scalePulse * Math.sin((nowMs / LAST_GLOW.pulseMs) * Math.PI * 2);
}

/** True on the frame a Frenzy begins, for the first time this session, for a player still early on the journey. */
export function giftDue(
  frenzyNow: boolean,
  frenzyBefore: boolean,
  alreadyGifted: boolean,
  completedPlaces: number,
): boolean {
  return frenzyNow && !frenzyBefore && !alreadyGifted && completedPlaces < GIFT.fewPlaces;
}

/** The coins the egg pays: most of the next chair's price (never less than the minimum), or a floor when none is left to buy. */
export function giftCoins(nextPrice: number | null): number {
  if (nextPrice === null || nextPrice <= 0) return GIFT.floorCoins;
  return Math.max(GIFT.minCoins, Math.ceil(nextPrice * GIFT.priceShare));
}
