/**
 * What the wash that ends a wave takes and when (pure, unit-tested): every creature still on the
 * field except the boss, the band and anything already leaving, one after another as the water
 * sweeps across.
 */

import { WASH } from './waveWash.data';

/** The few things the rules read of a creature. */
export interface Washable {
  readonly alive: boolean;
  readonly state: string;
  readonly isBoss: boolean;
  readonly kind: string;
  readonly x: number;
}

/** Whether the wash takes `t`: a live creature that is neither the boss nor one of the band. */
export function washable(t: Washable): boolean {
  return t.alive && t.state === 'live' && !t.isBoss && t.kind !== 'singer';
}

/** When each creature (by its x) is reached by a sweep from `left` to `right`, ms from the start. */
export function washDelays(xs: readonly number[], left: number, right: number): number[] {
  const span = Math.max(1, right - left);
  return xs.map((x) => Math.round(Math.min(1, Math.max(0, (x - left) / span)) * WASH.sweepMs));
}

/** Whether the wall is between two waves (the wash, the fresh start, the tease): nothing new may arrive. */
export function betweenWaves(directorPhase: string, flowPhase: string): boolean {
  return directorPhase === 'waves' && ['clear', 'breather', 'tease'].includes(flowPhase);
}

/** The gold a washed creature pays: its own, nothing more; a thief's loot comes back whole. */
export function washGold(gold: number, loot: number): number {
  return Math.max(0, Math.round(gold * WASH.paySlice)) + Math.max(0, Math.round(loot));
}
