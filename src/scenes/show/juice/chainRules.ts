/**
 * The hit chain (report D3 with B's sweep combo, 2026-12-14): a link is a hit on a different
 * instrument within a second of the last link (or any tap that lands). The chain grows with each
 * link, earns a word at x3, x5, x8 and x12, and a pause over a second fizzles it with no penalty.
 * Pure, so it is unit-tested.
 */

/** A link must come within this many ms of the last. */
export const CHAIN_WINDOW_MS = 1000;
/** The chain's bonus counts to here. */
export const CHAIN_CAP = 8;
/** The words, from this many links up. */
export const CHAIN_WORDS: readonly { readonly at: number; readonly word: string }[] = [
  { at: 3, word: 'NICE!' },
  { at: 5, word: 'WOW!' },
  { at: 8, word: 'SPLASH!' },
  { at: 12, word: 'SPLASH-TASTIC!' },
];
/** Each link above the second pays this share of the show's third-star figure, times the chain (capped). */
export const CHAIN_PAY_SHARE = 0.002;
/** At most this many links pay in one show, so a first journey stays under the coin cap. */
export const CHAIN_PAY_MAX_LINKS = 24;
/** The window those links are counted in, ms: a show that never ends pays at most that many in every window. */
export const CHAIN_PAY_WINDOW_MS = 60_000;
/** A chain pays only from this many links (a small bonus for a streak, not for two lucky hits). */
export const CHAIN_PAY_FROM = 5;

export interface ChainState {
  count: number;
  lastAt: number;
  lastId: number;
}

export function newChain(): ChainState {
  return { count: 0, lastAt: -Infinity, lastId: -1 };
}

/** A hit on instrument `id` at `now`; returns true if it was a new link. `id` -1 is a tap, which always links. */
export function link(s: ChainState, now: number, id: number): boolean {
  if (now - s.lastAt > CHAIN_WINDOW_MS) s.count = 0;
  const fresh = id < 0 || id !== s.lastId || s.count === 0;
  s.lastAt = now;
  if (!fresh) return false;
  s.lastId = id;
  s.count += 1;
  return true;
}

/** True when a chain of three or more has just run out (a soft fizzle). Resets it. */
export function fizzled(s: ChainState, now: number): boolean {
  if (s.count === 0 || now - s.lastAt <= CHAIN_WINDOW_MS) return false;
  const was = s.count >= 3;
  s.count = 0;
  return was;
}

/** The word a chain of `count` has earned, if it has just reached one. */
export function wordFor(count: number): string | null {
  return CHAIN_WORDS.find((w) => w.at === count)?.word ?? null;
}

/** Coins one link pays, given the show's third-star figure. */
export function linkPay(count: number, third: number): number {
  if (count < CHAIN_PAY_FROM) return 0;
  return Math.round(third * CHAIN_PAY_SHARE * Math.min(count, CHAIN_CAP));
}

/** The aim sweeping across a visitor links when it comes this close to its centre, px. */
export const SWEEP_PX = 70;
/** Visitor links use ids from here, so they never clash with an instrument's seat. */
export const SWEEP_ID_BASE = 1000;

/** The link id of the nearest visitor point within `SWEEP_PX` of `hand`, or -1. */
export function sweepId(
  points: readonly { readonly x: number; readonly y: number }[],
  hand: { readonly x: number; readonly y: number },
): number {
  let best = -1;
  let bestD = SWEEP_PX;
  points.forEach((p, i) => {
    const d = Math.hypot(p.x - hand.x, p.y - hand.y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best < 0 ? -1 : SWEEP_ID_BASE + best;
}
