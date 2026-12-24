/** The painted coin's pure rules: which spin frame shows, and how a payout is split into stacks, heaps and single coins. */

/** The spin cycle's four frames (coin, turn, edge, turn) turn this many times a second. */
export const SPIN_FPS = 9;
/** A payout of this many coins or more sends a stack; of `HEAP_FROM` or more, a heap. */
export const STACK_FROM = 6;
export const HEAP_FROM = 14;
/** Coins one stack or heap stands for. */
export const STACK_WORTH = 5;
export const HEAP_WORTH = 10;

export interface Payout {
  singles: number;
  stacks: number;
  heaps: number;
}

/** Which of the four spin frames shows at `lifeS`, offset by `phase` (so neighbours are out of step). */
export function spinFrame(lifeS: number, phase: number): number {
  return Math.floor(lifeS * SPIN_FPS + phase) % 4;
}

/** A payout of `n` coins as singles, with a stack or a heap standing for part of a big one. */
export function splitPayout(n: number): Payout {
  if (n >= HEAP_FROM) return { singles: n - HEAP_WORTH, stacks: 0, heaps: 1 };
  if (n >= STACK_FROM) return { singles: n - STACK_WORTH, stacks: 1, heaps: 0 };
  return { singles: n, stacks: 0, heaps: 0 };
}

/** A coin flies home (to the bar or the purse) in this long once it starts, s, whatever the distance. */
export const HOME_FLIGHT_S = 0.42;
/** It swings up this far on the way, px, so the flight reads as a toss into the bag. */
const HOME_LIFT_PX = 70;

/**
 * Where a coin that set off home from `from` is `t` s later, with home at `to` now (it may move):
 * smoothly faster to start, a little lift, and `done` once it is there.
 */
export function homePoint(
  from: { readonly x: number; readonly y: number },
  to: { readonly x: number; readonly y: number },
  t: number,
): { x: number; y: number; done: boolean } {
  const k = Math.min(1, Math.max(0, t / HOME_FLIGHT_S));
  const e = k * k * (3 - 2 * k);
  return {
    x: from.x + (to.x - from.x) * e,
    y: from.y + (to.y - from.y) * e - HOME_LIFT_PX * Math.sin(Math.PI * k) * (1 - k),
    done: k >= 1,
  };
}
