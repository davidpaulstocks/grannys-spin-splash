/**
 * The carnival prototype's funnel events (Poki `measure`, short fixed names): carnival/run/start,
 * carnival/wave/<1..10>, carnival/boss/<1..3>, carnival/run/end.
 */

import * as poki from '../poki';

/** Waves are named one by one up to this many, then they all count as the last. */
export const NAMED_WAVES = 10;
/** Bosses are named one by one up to this many. */
export const NAMED_BOSSES = 3;

/** The bucket of wave `n` (1-based). */
export function waveBucket(n: number): string {
  return String(Math.min(NAMED_WAVES, Math.max(1, Math.floor(n))));
}

/** The bucket of the nth boss met (1-based). */
export function bossBucket(n: number): string {
  return String(Math.min(NAMED_BOSSES, Math.max(1, Math.floor(n))));
}

export function carnivalStarted(): void {
  poki.measure('carnival', 'run', 'start');
}

export function carnivalWave(n: number): void {
  poki.measure('carnival', 'wave', waveBucket(n));
}

export function carnivalBoss(n: number): void {
  poki.measure('carnival', 'boss', bossBucket(n));
}

export function carnivalEnded(): void {
  poki.measure('carnival', 'run', 'end');
}

/** How many critters have been found in a place's scenery (1..5). */
export function carnivalFind(n: number): void {
  poki.measure('carnival', 'find', String(Math.min(5, Math.max(1, Math.floor(n)))));
}

/** A prop was played with for the first time in a run ('ball'). */
export function carnivalProp(id: string): void {
  poki.measure('carnival', 'prop', id);
}
