/** cast/'s pure rules (lane 3): how much a landing soaks, what a musician looks like at a soak, the return's pop. */

import { MAX_SPINNER_SPEED } from '../../../entities/spinner/spinner.data';
import {
  BACK_POP,
  FEED_CAP_SHARE,
  FEED_SOAK_PER_CELL,
  SOAK_REACH,
  SOAK_REACH_FIRST,
} from '../restore.data';
import { soakSecondsFor } from '../restoreRules';
import type { CastMember, CastSize } from '../restore.types';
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

/** How many of a musician's radii a landing may be from it and still count: wider until the first musician of a place is back. */
export function reachFor(backCount: number): number {
  return backCount === 0 ? SOAK_REACH_FIRST : SOAK_REACH;
}

/**
 * The musician fresh colour at (x, y) feeds: the faded or soaking one nearest it (the one the guide
 * rings, which reads the same rule), the lowest seat on a tie. Null when none is faded.
 */
export function feedTarget(
  members: readonly Pick<CastMember, 'seat' | 'state' | 'x' | 'y'>[],
  x: number,
  y: number,
): number | null {
  let best: number | null = null;
  let bestD = Infinity;
  for (const m of members) {
    if (m.state !== 'faded' && m.state !== 'soaking') continue;
    const d = Math.hypot(m.x - x, m.y - y);
    if (d < bestD) {
      best = m.seat;
      bestD = d;
    }
  }
  return best;
}

/**
 * The soak after `freshCells` newly coloured cells feed a musician at `soak`: each cell adds
 * `FEED_SOAK_PER_CELL`, and feeding alone never takes a musician past `FEED_CAP_SHARE` (a musician
 * already past it gets nothing from painting, and water on it is untouched by this cap).
 */
export function feedAfter(soak: number, freshCells: number): SoakResult {
  if (!(freshCells > 0) || soak >= FEED_CAP_SHARE) return { soak, gained: 0 };
  const next = Math.min(FEED_CAP_SHARE, soak + freshCells * FEED_SOAK_PER_CELL);
  return { soak: next, gained: next - soak };
}

/** A spark may fly: `gapMs` since the last, and fewer than `cap` already in the air. */
export function sparkDue(
  now: number,
  lastAt: number,
  gapMs: number,
  alive: number,
  cap: number,
): boolean {
  return now - lastAt >= gapMs && alive < cap;
}

/** A point `t` (0 to 1) along a bowed path from `from` to `to`: straight line plus a rise of `arcShare` of the distance at the middle. */
export function arcPoint(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  t: number,
  arcShare: number,
): { x: number; y: number } {
  const c = Math.max(0, Math.min(1, t));
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  return {
    x: from.x + (to.x - from.x) * c,
    y: from.y + (to.y - from.y) * c - Math.sin(c * Math.PI) * dist * arcShare,
  };
}
