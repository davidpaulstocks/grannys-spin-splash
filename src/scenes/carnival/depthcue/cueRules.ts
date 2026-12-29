/** The depth cue as pure rules (unit-tested): the switch, the mark's size and state for a pull, and how it fades. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { isReady } from '../rig/slingFeelRules';
import { scaleAt, unit } from '../depthfire/depthFireRules';
import { CUE, DEPTHCUE_ON, DEPTHCUE_PARAM } from './depthcue.data';

export function depthCueOn(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
  on: boolean = DEPTHCUE_ON,
): boolean {
  return on && !(links && new URLSearchParams(search).get(DEPTHCUE_PARAM) === '0');
}

export type CueState = 'calm' | 'hot' | 'ready';

/** What the mark is: warm when a creature is on it, gold at a full pull, else calm. */
export function cueState(locked: boolean, power: number): CueState {
  if (locked) return 'hot';
  return isReady(power) ? 'ready' : 'calm';
}

/** The inner ring's size, a share of the mark: it closes in as the pull deepens. */
export const innerShare = (power: number): number =>
  CUE.innerLight + (CUE.innerReady - CUE.innerLight) * unit(power);

/** The mark's half width (logical px): the splash's, never under the floor, shrunk by the lawn's perspective at depth `u`. */
export const markHalf = (splash: number, u: number): number =>
  Math.max(CUE.minPx, splash) * (1 - (1 - CUE.farShare) * unit(u));

/** The breath of the whole mark (a share of its size) and the beat of the inner ring when ready, at `ms`. */
export function breathAt(
  ms: number,
  ready: boolean,
  still: boolean,
): { outer: number; inner: number } {
  if (still) return { outer: 1, inner: 1 };
  const w = (Math.PI * 2 * ms) / CUE.breathMs;
  const b = (Math.PI * 2 * ms) / CUE.readyMs;
  return {
    outer: 1 + CUE.breath * Math.sin(w),
    inner: ready ? 1 + CUE.readyBeat * Math.sin(b) : 1,
  };
}

/** The mark's opacity share after `dtMs` more, rising while there is a landing and falling when there is not. */
export function fadeStep(share: number, showing: boolean, dtMs: number): number {
  const rate = showing ? 1 / CUE.fadeInMs : -1 / CUE.fadeOutMs;
  return unit(share + rate * Math.max(0, dtMs));
}

/** The bomb ghost's drawn scale at depth `u`, against the icon's own: small and far, bigger and near. */
export const ghostScale = (u: number): number => scaleAt(u);
