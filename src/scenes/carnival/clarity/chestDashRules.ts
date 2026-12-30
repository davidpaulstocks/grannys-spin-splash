/** Where the dash chest is, how much time it has and what its ring looks like (pure, unit-tested). */

import { CHEST_DASH as D } from './chestDash.data';

const unit = (k: number): number => Math.max(0, Math.min(1, k));

/** Seconds' share left, 1 at the start to 0 when it is gone. */
export const timeLeft = (ms: number): number => 1 - unit(ms / D.lifeMs);

/** Whether its time is up. */
export const expired = (ms: number): boolean => ms >= D.lifeMs;

/** Across the view `left` to `right`, `dir` +1 left to right or -1 back, `ms` into its life: from just off one edge to just off the other. */
export function dashX(ms: number, left: number, right: number, h: number, dir: 1 | -1): number {
  const a = left - h * 0.5;
  const b = right + h * 0.5;
  const k = unit(ms / D.lifeMs);
  return dir > 0 ? a + (b - a) * k : b - (b - a) * k;
}

/** Its height: the lane's line plus a gentle bob. */
export const dashY = (ms: number, base: number): number =>
  base + Math.sin((ms / 1000) * D.bobRate) * D.bobPx;

/** The countdown ring's radius in chest heights. */
export const ringRadius = (ms: number): number =>
  D.ring.to + (D.ring.from - D.ring.to) * timeLeft(ms);

/** The ring's alpha: steady, then flashing fast for the last `flashMs`. */
export function ringAlpha(ms: number): number {
  const left = D.lifeMs - ms;
  if (left > D.flashMs) return 0.85;
  return 0.45 + 0.45 * Math.abs(Math.sin((ms / 1000) * 14));
}

/** The chest's own alpha: whole, then gone over the last `fadeMs`. */
export const chestAlpha = (ms: number): number => unit((D.lifeMs - ms) / D.fadeMs);
