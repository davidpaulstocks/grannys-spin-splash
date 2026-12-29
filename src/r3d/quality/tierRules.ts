/** The tier a frame rate asks for (pure, unit-tested). */

import { TIER, type Tier } from './quality.data';

const ORDER: readonly Tier[] = ['flat', 'reduced', 'full'];

/** What `fps`, measured over the probe, says this device can carry. */
export function tierFor(fps: number): Tier {
  if (!(fps > 0)) return 'full'; // nothing measured: nothing decided
  if (fps >= TIER.fullFps) return 'full';
  return fps >= TIER.reducedFps ? 'reduced' : 'flat';
}

/** The lower of the two: a session only ever steps down. */
export const lowerOf = (a: Tier, b: Tier): Tier =>
  ORDER[Math.min(ORDER.indexOf(a), ORDER.indexOf(b))] ?? 'full';

/** A kept word as a tier; anything else is no word at all. */
export const asTier = (v: string | null | undefined): Tier | null =>
  ORDER.find((t) => t === v) ?? null;
