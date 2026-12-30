/** HUD truth's pure rules (unit-tested): the counting number, the ring's step and the chain after a miss. */

import { LEAN_GOLD, LEVEL_RING, MISS_ONE_ON, MISS_TAKES } from './hudtruth.data';

/** The number shown after `dtMs`, moving toward `target`: a share of the gap, never slower than the floor, never past it. */
export function easeGold(shown: number, target: number, dtMs: number): number {
  if (shown === target) return shown;
  const gap = target - shown;
  const step = Math.max(Math.abs(gap) * LEAN_GOLD.easePerS, LEAN_GOLD.minPerS) * (dtMs / 1000);
  return Math.abs(gap) <= step ? target : shown + Math.sign(gap) * step;
}

/** The text shown for `n` coins: whole, with thousands separators. */
export function goldText(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

/** The ring's baked picture for a fill of `share` (0 to 1): 0 is empty, `steps` is full. */
export function ringStep(share: number): number {
  const s = Math.max(0, Math.min(1, Number.isFinite(share) ? share : 0));
  return Math.round(s * LEVEL_RING.steps);
}

/** The chain after a miss: one off, never below zero (`on` false: cleared, as before this change). */
export function chainAfterMiss(chain: number, on: boolean = MISS_ONE_ON): number {
  return on ? Math.max(0, chain - MISS_TAKES) : 0;
}
