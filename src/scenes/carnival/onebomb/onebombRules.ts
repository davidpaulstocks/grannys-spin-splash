/** One bomb a throw: whether it plays, and its small rules (pure over their inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import type { Bolt } from '../controls/fire.types';
import type { LauncherId, LauncherSpec } from '../launchers/launcher.types';
import {
  ONE,
  ONE_DIVES,
  ONE_FX,
  ONE_ROW_ELSE,
  ONE_ROWS,
  ONEBOMB_ON,
  ONEBOMB_PARAM,
  ONEBOMB_PLACES,
} from './onebomb.data';

/** Set by tests. */
let forced: boolean | null = null;
let here = false;
export function forceOneBomb(on: boolean | null): void {
  forced = on;
  here = on ?? false;
}

export function oneBombFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if (forced !== null) return forced;
  if (!ONEBOMB_ON || !place || !ONEBOMB_PLACES.includes(place)) return false;
  return !(links && new URLSearchParams(search).get(ONEBOMB_PARAM) === '0');
}

/** The place being played has changed: what `oneBombNow` answers from here on. */
export function enterOneBomb(place: string | undefined): void {
  here = oneBombFor(place);
}
export const oneBombNow = (): boolean => here;

/** `one` where a throw is one bomb, `was` everywhere else. */
export const oneOr = <T>(was: T, one: T): T => (here ? one : was);
/** `n` things cut to `share`, never to none. */
export const oneFew = (n: number, share: number): number =>
  here && n > 0 ? Math.max(1, Math.round(n * share)) : n;
/** The coins a pop throws. */
export const oneCoins = (n: number): number =>
  here && n <= ONE_FX.popCoinsTo ? Math.min(n, ONE_FX.coins) : n;

/** The launcher whose flight a bomb is drawn with. */
export const plainLob = (id: LauncherId): LauncherId => (here ? 'bomb' : id);

/** The water a release bursts from the pouch with: none, so the bomb is the only thing that leaves. */
export const pouchWater = <W>(fire: { readonly water: W | null }): W | null =>
  here ? null : fire.water;

/** What a hit by launcher `l` pays, against the plain bomb's. */
export function hitPayOf(l: Pick<LauncherSpec, 'id' | 'stage'>): number {
  const row = ONE_ROWS[l.id] ?? ONE_ROW_ELSE;
  return row.pay * (1 + ONE.payPerStage * l.stage);
}

/**
 * Launcher `l` as it throws where a throw is one bomb: one plain bomb, no fan, burst, splash, bounce,
 * pierce or puddle. What is left of it is its picture, its colour, the pull, a size and a hit's pay.
 */
export function asOneBomb(l: LauncherSpec): LauncherSpec {
  const row = ONE_ROWS[l.id] ?? ONE_ROW_ELSE;
  return {
    id: 'bomb',
    label: l.label,
    pullScale: l.pullScale,
    rangeCurve: l.rangeCurve,
    drawMs: Math.min(l.drawMs, ONE.drawMs),
    speed: 1,
    size: ONE.size * row.size,
    fan: 1,
    fanStep: 0,
    burst: 1,
    burstGapMs: 0,
    splash: 0,
    bounces: 0,
    pierce: 0,
    puddleS: 0,
    puddleR: 0,
    shake: 0,
    stage: l.stage,
    gunId: l.gunId,
    ...(l.pay !== undefined ? { pay: l.pay } : {}),
    hitPay: hitPayOf(l),
  };
}

/** A bolt about to leave ends at the first thing it meets, whatever power-up is held. */
export function oneBolt(b: Bolt): void {
  if (!here) return;
  b.pierce = 0;
  b.ricochets = 0;
  b.floorBounce = false;
  b.wallMax = 0;
  b.splash = 0;
  b.landSplash = 0;
  b.puddle = null;
  b.size = Math.min(b.size, ONE.sizeMax);
}

/** When the pouch is ready after a throw at `now`: once it has refilled and, where one bomb flies at a time, the bomb is down. */
export const readyAfter = (now: number, reloadMs: number, airMs: number): number =>
  now + (here ? Math.max(reloadMs, airMs) : reloadMs);

/** What streak marks count: `n` hits in a row, for the nth callout. */
export const markAt = (marks: readonly number[], i: number, was: number): number =>
  here ? (marks[i] ?? Infinity) : was;

/** How dives behave where a throw is one bomb. */
export const oneTier = <T extends { share: number; gapS: number; flightS: number }>(t: T): T =>
  here
    ? {
        ...t,
        share: t.share * ONE_DIVES.share,
        gapS: t.gapS * ONE_DIVES.gap,
        flightS: t.flightS * ONE_DIVES.flight,
      }
    : t;

/** A click (`dist`: how far off it points) is not turned toward a creature that merely stands along its line, at another depth. A prize or a fixture under it still is. */
export const straightTo = (
  dist: number | undefined,
  on: { readonly t: { readonly fixed?: boolean; readonly prize?: boolean } } | null,
): boolean => here && dist !== undefined && !on?.t.fixed && !on?.t.prize;
