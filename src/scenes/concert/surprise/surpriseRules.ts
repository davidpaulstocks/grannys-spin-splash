/** When the next rung of the surprise ladder fires (pure, unit-tested). */

import {
  FIRST_SURPRISE_MIN_PADLOCKS,
  LADDER_END_MS,
  SURPRISE_LADDER,
  SURPRISE_MIN_GAP_MS,
  type SurpriseStep,
} from './surprise.data';

/** How far up the ladder the session is. */
export interface LadderState {
  /** The next rung's index. */
  readonly next: number;
  /** The live session time the last rung fired, ms (negative infinity before any). */
  readonly lastFiredMs: number;
}

/** What the ladder needs to know each frame. */
export interface LadderInputs {
  /** Live session time, ms. */
  readonly liveMs: number;
  /** Something big is on stage already (a front, a menace, a treat). */
  readonly blocked: boolean;
  /** Padlocks the player has broken across the tour (the first rung waits for the second). */
  readonly padlocks: number;
  /** Asks the disclosure gate for room for one more new thing (asked only when a rung is due, as an answer of yes uses the room). */
  readonly gateOpen: () => boolean;
}

/** A ladder not yet started. */
export const FRESH_LADDER: LadderState = { next: 0, lastFiredMs: Number.NEGATIVE_INFINITY };

/** True while the ladder is still being climbed (so the usual random events wait). */
export function ladderActive(
  state: LadderState,
  liveMs: number,
  ladder = SURPRISE_LADDER,
): boolean {
  return state.next < ladder.length && liveMs < LADDER_END_MS;
}

/** One step: the rung to fire now (or null) and the state after. */
export function stepLadder(
  state: LadderState,
  input: LadderInputs,
  ladder: readonly SurpriseStep[] = SURPRISE_LADDER,
): { readonly fire: SurpriseStep | null; readonly state: LadderState } {
  const step = ladder[state.next];
  if (!step || input.liveMs >= LADDER_END_MS) return { fire: null, state };
  if (state.next === 0 && input.padlocks < FIRST_SURPRISE_MIN_PADLOCKS)
    return { fire: null, state };
  const due = input.liveMs >= step.atMs && input.liveMs - state.lastFiredMs >= SURPRISE_MIN_GAP_MS;
  if (!due || input.blocked || !input.gateOpen()) return { fire: null, state };
  return { fire: step, state: { next: state.next + 1, lastFiredMs: input.liveMs } };
}

/** A rung was due but could not be delivered (nothing to show it on): moves past it without firing. */
export function skipRung(state: LadderState): LadderState {
  return { ...state, next: state.next + 1 };
}
