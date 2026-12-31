/** How direct the launcher in hand throws (pure over its inputs, unit-tested): 1 for the first launcher, down to 0 by the fifth. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import type { ArcRow } from '../depthfire/depthfire.data';
import { rowOf } from '../launchers/catalogRules';
import { QUICK_LOBS_ON } from '../launchers/flight/flight.data';
import { DIRECT_BY_RANK, FASTFIRST_ON, FASTFIRST_PARAM } from './fastfirst.data';

/** Set by tests. */
let forced: boolean | null = null;
export function forceFastFirst(on: boolean | null): void {
  forced = on;
}

/** Set by tests: false brings back the weighty calm flight the older tests pin. */
let quickForced: boolean | null = null;
export function forceQuickPace(on: boolean | null): void {
  quickForced = on;
}
/** Whether the calm flight's time is capped at `QUICK_PACE` (the quicker lobs, `QUICK_LOBS_ON`). */
export const quickPaceOn = (): boolean => quickForced ?? QUICK_LOBS_ON;

/** Whether the fast first flight plays on this page. */
export function fastFirstOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if (forced !== null) return forced;
  return FASTFIRST_ON && !(links && new URLSearchParams(search).get(FASTFIRST_PARAM) === '0');
}

/** The directness (0 to 1) of ladder place `rank` (0-based); none past the table. */
export function directnessOfRank(rank: number): number {
  if (!Number.isInteger(rank) || rank < 0) return 0;
  return DIRECT_BY_RANK[rank] ?? 0;
}

/** The directness of launcher `gunId`: by its place on the ladder, 0 for one that is not on it or with the switch off. */
export function directnessOf(gunId: string | undefined, on: boolean = fastFirstOn()): number {
  if (!on || !gunId) return 0;
  const row = rowOf(gunId);
  return row ? directnessOfRank(row.order - 1) : 0;
}

let now = 0;
/** The launcher in hand has changed: what `directNow` answers from here on. */
export function setDirectness(gunId: string | undefined): void {
  now = directnessOf(gunId);
}
/** How direct the throw in hand is, 0 to 1. */
export const directNow = (): number => now;

/** `a` toward `b` by `k`. */
export const mixNum = (a: number, b: number, k: number): number => a + (b - a) * k;

/** A row of arcs blended toward the fast flat ones by `k`. */
export function mixRow(base: ArcRow, fast: ArcRow, k: number): ArcRow {
  if (k <= 0) return base;
  return {
    apex: mixNum(base.apex, fast.apex, k),
    s: mixNum(base.s, fast.s, k),
    perU: mixNum(base.perU, fast.perU, k),
    splash: mixNum(base.splash, fast.splash, k),
  };
}
