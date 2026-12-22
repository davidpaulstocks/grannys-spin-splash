/** The character state machine (pure, unit-tested): which look a character has after `hits` hits. */

import { POP_EXTRA, POP_MS, type TState } from './transform.data';

/** dormant with no hits; activated after the first; showpiece once `needed` hits are in (if it has one). */
export function stateFor(hits: number, needed: number, hasShowpiece: boolean): TState {
  if (hits <= 0) return 'dormant';
  if (hasShowpiece && hits >= needed) return 'showpiece';
  return 'activated';
}

/** The texture each state shows: the painted per-state keys when given (and loaded), else the colour picture for all (the code transform does the rest). */
export function pictureFor(
  state: TState,
  base: string,
  states: readonly string[] | undefined,
  exists: (key: string) => boolean,
): string {
  const idx = state === 'dormant' ? 0 : state === 'activated' ? 1 : 2;
  const key = states?.[idx];
  return key !== undefined && exists(key) ? key : base;
}

/** The scale boost `ms` after a state change: starts at the pop and settles to 1. */
export function popScale(ms: number): number {
  const k = Math.max(0, 1 - ms / POP_MS);
  return 1 + POP_EXTRA * k * k;
}
