/** cast/'s pure rules (lane 3): how much a landing soaks, what a musician looks like at a soak, the return's pop. */

import { MAX_SPINNER_SPEED } from '../../../entities/spinner/spinner.data';
import { BACK_POP } from '../restore.data';
import { soakSecondsFor } from '../restoreRules';
import type { CastSize } from '../restore.types';
import { POP_RISE_SHARE, POP_SQUASH_SCALE } from './cast.data';

export interface SoakResult {
  readonly soak: number;
  readonly gained: number;
}

/** The soak after `seconds` of water (power already applied) on a musician of `size` at `placeIndex`: rises only, caps at 1. */
export function soakAfter(
  soak: number,
  seconds: number,
  size: CastSize,
  placeIndex: number,
): SoakResult {
  if (!(seconds > 0) || soak >= 1) return { soak: Math.min(1, soak), gained: 0 };
  const gained = Math.min(1 - soak, seconds / soakSecondsFor(size, placeIndex));
  return { soak: soak + gained >= 1 ? 1 : soak + gained, gained };
}

/** The spinner's speed for a soak: it turns as fast as it has been soaked. */
export function speedForSoak(soak: number): number {
  return Math.max(0, Math.min(1, soak)) * MAX_SPINNER_SPEED;
}

function smooth(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** How opaque the colour spinner is (it fades in as soak rises) and how opaque the faded look is (it fades out), for a musician `appear` (0 to 1) on stage. */
export function alphasFor(
  soak: number,
  appear: number,
): { readonly spinner: number; readonly look: number } {
  const s = smooth(soak);
  const a = Math.max(0, Math.min(1, appear));
  return { spinner: s * a, look: (1 - s) * a };
}

/** The return's size multiplier `ms` after the musician came back: a squash, a pop to `BACK_POP.pop`, a settle to 1. 1 before and after. */
export function popScaleAt(ms: number): number {
  const { squashMs, pop, settleMs } = BACK_POP;
  if (ms <= 0 || ms >= squashMs + settleMs) return 1;
  if (ms < squashMs) return 1 + (POP_SQUASH_SCALE - 1) * smooth(ms / squashMs);
  const t = (ms - squashMs) / settleMs;
  if (t < POP_RISE_SHARE)
    return POP_SQUASH_SCALE + (pop - POP_SQUASH_SCALE) * smooth(t / POP_RISE_SHARE);
  return pop + (1 - pop) * smooth((t - POP_RISE_SHARE) / (1 - POP_RISE_SHARE));
}

export interface Candidate {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The candidate a landing at (x, y) is on: within `reach` of its radii, the nearest in radii when several. -1 for none. */
export function pickCandidate(
  candidates: readonly Candidate[],
  x: number,
  y: number,
  reach: number,
): number {
  let best = -1;
  let bestRatio = Number.POSITIVE_INFINITY;
  candidates.forEach((c, i) => {
    const ratio = Math.hypot(x - c.x, y - c.y) / Math.max(1, c.r);
    if (ratio <= reach && ratio < bestRatio) {
      best = i;
      bestRatio = ratio;
    }
  });
  return best;
}
