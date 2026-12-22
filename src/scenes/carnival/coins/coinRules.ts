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
