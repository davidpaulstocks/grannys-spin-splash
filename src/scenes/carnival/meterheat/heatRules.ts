/** The meter heat as pure rules (no Phaser, unit-tested): the switch, the colour and stage from the level and the three row lines, the bubble look and the cues that are not colour. */

import { featureOn } from '../../../systems/featureSwitch';
import { HEAT, METERHEAT_ON, METERHEAT_PARAM } from './meterheat.data';

export const meterHeatOn = (): boolean => featureOn(METERHEAT_PARAM, METERHEAT_ON);

export type Stage = 0 | 1 | 2 | 3;
export type Ticks = readonly [number, number, number];

const channel = (a: number, b: number, k: number, shift: number): number =>
  Math.round(((a >> shift) & 255) + (((b >> shift) & 255) - ((a >> shift) & 255)) * k);

/** A mix of two colours, `k` 0 to 1. */
export function mixRgb(a: number, b: number, k: number): number {
  const t = Math.max(0, Math.min(1, k));
  return (channel(a, b, t, 16) << 16) | (channel(a, b, t, 8) << 8) | channel(a, b, t, 0);
}

/** Tepid, warm, hot or boiling: one stage for each of the near, middle and far rows, and a full pull. */
export function stageOf(level: number, ticks: Ticks, ready: boolean): Stage {
  if (ready) return 3;
  if (level < ticks[0]) return 0;
  return level < ticks[1] ? 1 : 2;
}

/** The liquid's colour at `level`: aqua at the foot, yellow at the near row's line, orange at the middle's, red at the top; a full pull flickers. */
export function heatColour(level: number, ticks: Ticks, ready: boolean, ms = 0): number {
  if (ready) {
    const k = 0.5 + 0.5 * Math.sin((Math.PI * 2 * ms * HEAT.boilHz) / 1000);
    return mixRgb(HEAT.boilA, HEAT.boilB, k);
  }
  const [a, b] = ticks;
  if (level < a) return mixRgb(HEAT.cool, HEAT.warm, level / Math.max(1e-6, a));
  if (level < b) return mixRgb(HEAT.warm, HEAT.hot, (level - a) / Math.max(1e-6, b - a));
  return mixRgb(HEAT.hot, HEAT.red, (level - b) / Math.max(1e-6, 1 - b));
}

/** The bar's sideways shake at `ms`: nothing unless full (and not on a slow device). */
export const shakeAt = (ms: number, ready: boolean, still: boolean): number =>
  ready && !still ? HEAT.shakePx * Math.sin((Math.PI * 2 * ms * HEAT.shakeHz) / 1000) : 0;

/** The bubbles to be born in `dtMs` at `stage` (a fraction carries over in `carry`); none at all when `still`. */
export function bubblesBorn(
  stage: Stage,
  dtMs: number,
  carry: number,
  alive: number,
  still: boolean,
  cap: number = HEAT.bubbleMax,
): { born: number; carry: number } {
  if (still) return { born: 0, carry: 0 };
  const owed = carry + ((HEAT.bubblesPerS[stage] ?? 0) * Math.max(0, dtMs)) / 1000;
  const born = Math.max(0, Math.min(Math.floor(owed), cap - alive));
  return { born, carry: owed - Math.floor(owed) };
}

/** The steam wisp's opacity at `stage` (none below the hot one). */
export const steamAlpha = (stage: Stage): number =>
  stage < HEAT.steamFromStage ? 0 : (HEAT.steamAlpha[stage - HEAT.steamFromStage] ?? 0);

/** How many steps of `HEAT.tickEvery` the level has climbed from `prev` to `now` (ticks to play; none on the way down). */
export const tickSteps = (prev: number, now: number): number =>
  Math.max(0, Math.floor(now / HEAT.tickEvery) - Math.floor(prev / HEAT.tickEvery));

/** The pitch (Hz) of a tick at `level`: a rising scale up the bar. */
export const tickHz = (level: number): number =>
  HEAT.baseHz * Math.pow(2, Math.max(0, Math.min(1, level)) * 1.2);

/** The buzz for reaching `stage` from a lower one (empty: none). */
export const buzzFor = (from: Stage, to: Stage): readonly number[] =>
  to <= from ? [] : to === 3 ? HEAT.buzzFull : HEAT.buzzRow;
