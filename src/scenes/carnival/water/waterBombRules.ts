/** The water bomb's pure rules: wobble, splat size, how many droplets, how a stain fades. */

import { BOMB, DROPS, POUCH, SPLAT } from './waterBomb.data';

export interface Squash {
  /** Scale along the flight. */
  along: number;
  /** Scale across it. */
  across: number;
}

/** The bomb's stretched, wobbling shape at time `ms` (`seed` keeps neighbours out of step). */
export function bombSquash(ms: number, seed: number): Squash {
  const w = Math.sin(ms * BOMB.wobbleRate + seed * 1.7);
  return {
    along: BOMB.stretch + BOMB.stretchWobble * w,
    across: 1 - BOMB.thickWobble * w,
  };
}

/** Splat size for a hit: grows with the chain, capped. `size` is the bolt's size multiplier. */
export function splatScale(chain: number, size = 1): number {
  const c = Math.max(0, Math.min(SPLAT.maxChain, chain));
  return (SPLAT.baseScale + c * SPLAT.perChain) * Math.max(0.8, Math.min(1.5, size));
}

/** How many droplets a burst throws (halved on slow devices, never under 3). */
export function dropCount(chain: number, low: boolean): number {
  const n = Math.min(DROPS.max, Math.round(DROPS.base + Math.max(0, chain) * DROPS.perChain));
  return low ? Math.max(3, Math.ceil(n / 2)) : n;
}

/** A stain's scale at age `t` s: pops in with a small overshoot, then holds at 1. */
export function stainPop(t: number): number {
  if (t >= SPLAT.popS) return 1;
  const k = Math.max(0, t / SPLAT.popS);
  return 0.4 + 0.75 * k - (k > 0.7 ? (k - 0.7) * 0.5 : 0);
}

/** A stain's alpha at age `t` s: full to the hold, then a fade to nothing at its end. */
export function stainAlpha(t: number): number {
  const hold = SPLAT.lifeS * SPLAT.holdShare;
  if (t <= hold) return SPLAT.alpha;
  return SPLAT.alpha * Math.max(0, 1 - (t - hold) / (SPLAT.lifeS - hold));
}

/** True while a stain is still young enough to drip. */
export function stainDrips(t: number): boolean {
  return t < SPLAT.lifeS * SPLAT.dripShare;
}

/** The pouch balloon's squash at `ms` and pull `power` 0..1: it jiggles more the harder it is pulled. */
export function pouchSquash(ms: number, power: number): Squash {
  const p = Math.max(0, Math.min(1, power));
  const w = Math.sin(ms * POUCH.wobbleRate);
  const amp = POUCH.wobble + POUCH.wobblePower * p;
  return { along: 1 + 0.1 * p + amp * w, across: 1 - 0.05 * p - amp * w };
}

/** The scale a new stain may have so the live ones (`live` scales) stay within the area budget; never under the minimum. */
export function fitStain(live: readonly number[], k: number): number {
  const used = live.reduce((a, v) => a + v * v, 0);
  const room = SPLAT.areaBudget - used;
  if (room >= k * k) return k;
  return Math.max(SPLAT.minScale, Math.min(k, Math.sqrt(Math.max(0, room))));
}
