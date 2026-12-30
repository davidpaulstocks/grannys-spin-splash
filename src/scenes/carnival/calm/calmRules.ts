/** Whether the calm Garden plays, and its small rules (pure over their inputs, unit-tested). */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { spectacleNow, spectacleRoom, spectacleSpeed } from '../spectacle/spectacleRules';
import { CALM_PARAM, CALM_PLACE, CALM_WAVES, GARDEN_CALM_ON } from './calm.data';

/** Set by the tests that hold the old Garden's numbers. */
let forced: boolean | null = null;
export function forceCalm(on: boolean | null): void {
  forced = on;
  if (on !== null) here = on;
}

export function calmFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if ((place ?? CALM_PLACE) !== CALM_PLACE) return false;
  if (forced !== null) return forced;
  return GARDEN_CALM_ON && !(links && new URLSearchParams(search).get(CALM_PARAM) === '0');
}

let here = false;
/** The place being played has changed: what `calmNow` answers from here on. */
export function enterCalm(place: string | undefined): void {
  here = calmFor(place);
}
/** Whether the world on the screen is the calm Garden. */
export const calmNow = (): boolean => here;

/** `calm` in the calm Garden, `was` everywhere else. */
export const pick = <T>(was: T, calm: T): T => (here ? calm : was);
/** `n` things cut to `share` in the calm Garden, never to none. */
export const fewer = (n: number, share: number): number =>
  here && n > 0 ? Math.max(1, Math.round(n * share)) : n;

export interface CalmFlow {
  readonly quota: number;
  readonly group: number;
  readonly openBurst: number;
  readonly gapMs: number;
  readonly timeoutMs: number;
}

/** Wave `inRound` of the calm Garden (its third is the golden parade). */
export function calmFlow(inRound: number, parade: boolean, portrait: boolean): CalmFlow {
  const w = CALM_WAVES;
  const i = Math.max(0, Math.min(w.group.length - 1, inRound - 1));
  const row = portrait ? w.portrait : w.landscape;
  return {
    quota: parade ? w.parade.fillers : row[i] || w.parade.fillers,
    group: w.group[i] ?? 1,
    openBurst: parade ? 0 : w.open,
    gapMs: w.gapMs[i] ?? 1500,
    timeoutMs: parade ? w.parade.timeoutMs : w.timeoutMs,
  };
}

/** How fast creatures move in wave `inRound`, times their usual. */
export const calmSpeed = (inRound: number): number =>
  spectacleNow()
    ? spectacleSpeed(inRound)
    : (CALM_WAVES.speed[Math.max(0, Math.min(CALM_WAVES.speed.length - 1, inRound - 1))] ?? 1);

/** How many more may come on with `out` on the stage. */
export const calmRoom = (out: number, portrait: boolean): number =>
  spectacleNow()
    ? spectacleRoom(out, portrait)
    : Math.max(0, (portrait ? CALM_WAVES.most.portrait : CALM_WAVES.most.landscape) - out);
