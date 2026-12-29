/** The strike's chain as pure rules (no Phaser, unit-tested): who it leaps to, when, and what each leap pays. */

import { CHAIN } from './bigcharge.data';

export interface ChainSpot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/**
 * The creatures a chain leaps to, in order: from `start`, always the nearest one not yet used whose centre is
 * within `reach` of the one it leaps from, at most `max`. `used` (the creatures the landing already hit) are never chosen.
 */
export function chainTargets(
  start: { readonly x: number; readonly y: number },
  spots: readonly ChainSpot[],
  used: ReadonlySet<number>,
  reach: number,
  max: number = CHAIN.maxHops,
): ChainSpot[] {
  const out: ChainSpot[] = [];
  const taken = new Set(used);
  let at = start;
  while (out.length < max) {
    let best: ChainSpot | null = null;
    let bestD = Infinity;
    for (const s of spots) {
      if (taken.has(s.id)) continue;
      const d = Math.hypot(s.x - at.x, s.y - at.y);
      if (d <= reach && d < bestD) {
        best = s;
        bestD = d;
      }
    }
    if (!best) break;
    out.push(best);
    taken.add(best.id);
    at = best;
  }
  return out;
}

/** The reach by orientation, px. */
export const reachFor = (portrait: boolean): number =>
  CHAIN.reachPx[portrait ? 'upright' : 'sideways'];

/** When each of `n` leaps happens, ms after the landing (the first at `startMs`; the gap shrinks to keep the whole under `totalMs`). */
export function hopTimes(n: number): number[] {
  if (n <= 0) return [];
  const gap = n > 1 ? Math.min(CHAIN.gapMs, (CHAIN.totalMs - CHAIN.startMs - 300) / (n - 1)) : 0;
  return Array.from({ length: n }, (_, i) => CHAIN.startMs + i * gap);
}

/** How long, ms after the landing, the chain is over (its flourish included; 0 for none). */
export function chainEnd(n: number): number {
  if (n <= 0) return 0;
  return hopTimes(n)[n - 1] + CHAIN.arcMs + CHAIN.settleMs;
}

/** What leap number `k` (0 first) pays, as a multiple of a plain hit: rising by `payStep` a leap, capped. */
export const hopPay = (k: number): number => Math.min(CHAIN.payCap, 1 + CHAIN.payStep * (k + 1));
