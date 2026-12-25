/**
 * The premium padlock's rules as pure functions (unit-tested): how much of the Gold picture shows over
 * the Dull one, which gems are set and how one pops in, where a share of the padlock's canvas lies on the
 * screen, and how its pieces fly when it bursts. Numbers in `goal.data.ts`.
 */

import { BURST, PADLOCK } from './goal.data';
import type { PadlockPiece } from './padlockArt.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
/** A cage's padlock has three sockets, one for each milestone. */
const GEMS = 3;
/** Stepping by the golden ratio's fraction spreads the pieces' reaches evenly with no two alike. */
const SPREAD_STEP = 0.618;

/** Where the last padlock stands: shut, open for a beat before it bursts, or burst (from the burst on). */
export type PadlockBeat = 'shut' | 'open' | 'burst';

/** The padlock as drawn: its middle, its width and height on screen and its angle (radians). */
export interface LockPose {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly angle: number;
}

/** A band of a picture's rows: its top row and its height, px of the picture. */
export interface RowBand {
  readonly y: number;
  readonly height: number;
}

/** The rows of the Gold picture (`h` px tall) shown when `share` of the padlock is gold: it rises from the bottom. */
export function goldRows(share: number, h: number): RowBand {
  const s = clamp01(share);
  // One row more than the share, so no seam of Dull shows under a full fill.
  return { y: h * (1 - s), height: Math.min(h, h * s + 1) };
}

/** A band of light `band` (share of the height) riding the top of the gold, inside it: its rows, or null near empty or full (nothing to ride). */
export function edgeRows(share: number, h: number, band: number): RowBand | null {
  if (share <= PADLOCK.edgeMin || share >= 1 - PADLOCK.edgeMin) return null;
  const top = h * (1 - share);
  return { y: top, height: Math.min(band * h, h - top) };
}

/** How many gems are set: one for each milestone passed (0 to 3). */
export function gemsSet(done: number): number {
  return Math.min(GEMS, Math.max(0, Math.floor(done)));
}

/** How many gems are still in the padlock: one for each lock still holding the singer (3 to 0). */
export function gemsLeft(broken: number): number {
  return GEMS - gemsSet(broken);
}

/** A gem's scale `ms` after it was set: it pops in, swells past its size and settles at 1. */
export function gemPop(ms: number): number {
  const t = clamp01(ms / PADLOCK.gemPopMs);
  const turn = PADLOCK.gemPopTurn;
  if (t <= turn) {
    const k = t / turn;
    return PADLOCK.gemPopFrom + (PADLOCK.gemPopPeak - PADLOCK.gemPopFrom) * (1 - (1 - k) * (1 - k));
  }
  const k = (t - turn) / (1 - turn);
  const e = k * k * (3 - 2 * k);
  return PADLOCK.gemPopPeak + (1 - PADLOCK.gemPopPeak) * e;
}

/** Where the point at shares (sx, sy) of the padlock's canvas lies on the screen, for a padlock at `pose`. */
export function onLock(pose: LockPose, sx: number, sy: number): { x: number; y: number } {
  const dx = (sx - 0.5) * pose.w;
  const dy = (sy - 0.5) * pose.h;
  const c = Math.cos(pose.angle);
  const s = Math.sin(pose.angle);
  return { x: pose.x + dx * c - dy * s, y: pose.y + dx * s + dy * c };
}

/** One piece's flight out of the burst: where it starts, its throw and fall (px over the whole flight), its size on screen and its spin. */
export interface Flight {
  readonly x0: number;
  readonly y0: number;
  readonly vx: number;
  readonly vy: number;
  readonly fall: number;
  readonly w: number;
  readonly h: number;
  readonly angle0: number;
  readonly spin: number;
}

/** What a burst piece is: a piece of the padlock (shares of its canvas), and how high it is thrown and how much it spins (1 for a piece). */
export interface BurstPart extends PadlockPiece {
  readonly lift: number;
  readonly spin: number;
}

/**
 * The flights of `parts` from a padlock at `pose`: each from where it sits, outward from the padlock's
 * middle (straight up for one at the middle), thrown up first and then falling, a little further or nearer
 * than the next, spinning away from the middle (not at all when `still`: a slow phone).
 */
export function burstFlights(
  pose: LockPose,
  parts: readonly BurstPart[],
  still: boolean,
): Flight[] {
  return parts.map((p, i) => {
    const at = onLock(pose, p.x, p.y);
    const dx = at.x - pose.x;
    const dy = at.y - pose.y;
    const len = Math.hypot(dx, dy);
    const ux = len > 1e-6 ? dx / len : 0;
    const uy = len > 1e-6 ? dy / len : -1;
    const reach =
      BURST.reach *
      pose.h *
      (1 - BURST.reachSpread / 2 + BURST.reachSpread * ((i * SPREAD_STEP) % 1));
    const side = ux === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(ux);
    return {
      x0: at.x,
      y0: at.y,
      vx: ux * reach,
      vy: uy * reach * BURST.vertical - BURST.lift * p.lift * pose.h,
      fall: BURST.fall * pose.h,
      w: p.w * pose.w,
      h: p.h * pose.h,
      angle0: pose.angle,
      spin: still ? 0 : ((side * BURST.spinDeg * p.spin) / 180) * Math.PI,
    };
  });
}

/** Where a flight is `t` (0 to 1) of the way through the burst: its middle, angle (radians) and alpha. */
export function flightAt(
  f: Flight,
  t: number,
): { x: number; y: number; angle: number; alpha: number } {
  const k = clamp01(t);
  const fade = clamp01((k - BURST.fadeFrom) / (1 - BURST.fadeFrom));
  return {
    x: f.x0 + f.vx * k,
    y: f.y0 + f.vy * k + 0.5 * f.fall * k * k,
    angle: f.angle0 + f.spin * k,
    alpha: 1 - fade * fade,
  };
}
