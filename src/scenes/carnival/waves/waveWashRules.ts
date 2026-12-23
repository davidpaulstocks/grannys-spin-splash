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

/**
 * Where the sweep's band of water is drawn: over the field only, from the top of the view down to
 * the play line, never across the launcher's band (Poki phone playtest, 2026-12-23: a full-height
 * flat strip crossing the screen in a single frame read as a glitch). Its centre y and height.
 */
export function washBandBox(top: number, lineY: number): { y: number; h: number } {
  const h = Math.max(0, lineY - top);
  return { y: top + h / 2, h };
}

/** The band's alpha across its width (`u` 0 to 1, edge to edge): soft at both sides, full in the middle. */
export function washBandProfile(u: number): number {
  const k = Math.min(1, Math.max(0, u));
  return Math.sin(Math.PI * k) ** WASH.bandSoftness;
}
