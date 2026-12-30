/** The lively Garden's small rules (pure over their inputs, unit-tested): whether it plays, the wave rows, sizes, the fun fodder. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { SPECTACLE, SPECTACLE_ON, SPECTACLE_PARAM, SPECTACLE_PLACE } from './spectacle.data';

let forced: boolean | null = null;
/** Set by the tests that hold the calm Garden's numbers (null: the real switch). */
export function forceSpectacle(on: boolean | null): void {
  forced = on;
  if (on !== null) here = on;
}

export function spectacleFor(
  place: string | undefined,
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  if ((place ?? SPECTACLE_PLACE) !== SPECTACLE_PLACE) return false;
  if (forced !== null) return forced;
  return SPECTACLE_ON && !(links && new URLSearchParams(search).get(SPECTACLE_PARAM) === '0');
}

let here = false;
/** The place being played has changed. */
export function enterSpectacle(place: string | undefined): void {
  here = spectacleFor(place);
}
/** Whether the world on the screen is the lively Garden. */
export const spectacleNow = (): boolean => here;

const side = (portrait: boolean): 'portrait' | 'landscape' => (portrait ? 'portrait' : 'landscape');
const slot = (i: number, n: number): number => Math.max(0, Math.min(n - 1, i));

export interface SpectacleFlow {
  readonly quota: number;
  readonly group: number;
  readonly openBurst: number;
  readonly gapMs: number;
  readonly minAlive: number;
}

/** Wave `inRound` of the lively Garden; the parade keeps its own set piece and only gets more fillers. */
export function spectacleFlow(
  inRound: number,
  parade: boolean,
  portrait: boolean,
  light: boolean,
): SpectacleFlow {
  const w = SPECTACLE.waves;
  const i = slot(inRound - 1, w.group.length);
  const row = portrait ? w.portrait : w.landscape;
  const k = light ? SPECTACLE.lightShare + 0.2 : 1;
  const s = side(portrait);
  return {
    quota: Math.ceil((parade ? w.parade.fillers : row[i] || w.parade.fillers) * (parade ? 1 : k)),
    group: w.group[i] ?? 2,
    openBurst: parade ? 0 : Math.ceil(w.open[s] * k),
    gapMs: w.gapMs[i] ?? 900,
    minAlive: Math.ceil(w.minAlive[s] * k),
  };
}

/** How fast creatures move in wave `inRound`. */
export const spectacleSpeed = (inRound: number): number =>
  SPECTACLE.waves.speed[slot(inRound - 1, SPECTACLE.waves.speed.length)] ?? 1;

/** How many more may come on with `out` on the stage. */
export const spectacleRoom = (out: number, portrait: boolean): number =>
  Math.max(0, SPECTACLE.waves.most[side(portrait)] - out);

/** The share of the stage the creatures may cover. */
export const stageShareFor = (portrait: boolean): number => SPECTACLE.stageShare[side(portrait)];

/** A creature's size in the lively Garden: `size` (already scaled for the view) made bigger, never under the floor, never over the cap. */
export function spectacleSize(
  size: number,
  portrait: boolean,
  def: { readonly boss?: boolean; readonly kind: string },
): number {
  if (!here || def.boss || def.kind === 'singer') return size;
  const z = SPECTACLE.size;
  const s = side(portrait);
  const cap = Math.max(size, z.cap[s]);
  return Math.min(cap, Math.max(size * z.boost[s], z.floor[s]));
}

/** Whether `id` is one of the old fun things. */
export const isFun = (id: string): boolean => SPECTACLE.fun.ids.includes(id);

/** The speed arrival number `n` is thrown at: after the first dozen, now and then a streaker (`roll` is 0 to 1). */
export function streakSpeed(n: number, roll: number): number {
  const k = SPECTACLE.streak;
  return n >= k.after && roll < 1 / k.oneIn ? k.speed : 1;
}

/** The fun fodder's weight beside a gang pool whose weights add up to `gangWeight`, spread over `n` things. */
export function funWeight(gangWeight: number, n: number): number {
  const f = SPECTACLE.fun.share;
  return n > 0 ? (gangWeight * f) / (1 - f) / n : 0;
}

/** Confetti bits for link `chain` of a chain (0: none yet). */
export function chainConfetti(chain: number, light: boolean): number {
  const c = SPECTACLE.chain;
  if (chain < c.from) return 0;
  const n = Math.min(c.confettiMax, c.confetti + (chain - c.from) * c.perLink);
  return light ? Math.ceil(n * SPECTACLE.lightShare) : n;
}
