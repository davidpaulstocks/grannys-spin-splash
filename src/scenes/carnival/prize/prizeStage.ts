/**
 * How a prize's show may be staged by its caller (the unlock moment, `unlock/UnlockMoment.ts`): where
 * it hangs and how wide, its beats, the world's slow-down, its depth. With no stage the show is
 * `PADLOCK_SHOW` held at `heldSpot`, as it has always been (the Line-Up and `?arm=unlock:off`).
 */

import type { PrizePhase, PrizeShow } from './prizeRules';

/** A point, logical px. */
export interface Pt {
  x: number;
  y: number;
}

export interface PrizeStage {
  /** Where it is held up, and its width there, px. */
  readonly held: { readonly x: number; readonly y: number; readonly w: number };
  /** The pop's length, when the dive starts and how long it takes, ms. */
  readonly popMs: number;
  readonly flyAtMs: number;
  readonly flyMs: number;
  /** The world runs slow this long as it opens, ms. */
  readonly slowMs: number;
  /** A press from here sends it on its way, ms. */
  readonly skipFromMs: number;
  /** The picture's depth (its rays just under it), and how much wider its rays are. */
  readonly depth: number;
  readonly raysBelow: number;
  readonly raysScale: number;
}

/** Where the launcher in its show is now (the ribbon rides under it). */
export interface PrizePose {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly phase: PrizePhase;
}

/** The show's beats for a stage. */
export function stagedShow(s: PrizeStage): PrizeShow & { readonly skipFromMs: number } {
  return {
    popAtMs: 0,
    popMs: s.popMs,
    flyAtMs: s.flyAtMs,
    flyMs: s.flyMs,
    skipFromMs: s.skipFromMs,
  };
}
