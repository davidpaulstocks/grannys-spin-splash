/**
 * What the HUD's path strip shows (pure, unit-tested): the five pips of the prize being worked
 * toward, which are filled, how hard the record shakes and whether it glows or says "1 more".
 */

import type { SaveData } from '../../../types/save';
import { nextPrizeStep, prizeAt, stepsReached } from '../prizePath';
import {
  GLOW_AT_PIPS,
  PATH_HEAD_START,
  PRIZE_EVERY,
  SHAKE_PX,
  type PrizeContents,
} from '../prizePath.data';

export type PipKind = 'filled' | 'empty' | 'free';

export interface Pip {
  readonly step: number;
  readonly kind: PipKind;
}

/** Everything the strip draws from the save. */
export interface StripModel {
  readonly pips: readonly Pip[];
  /** Pips filled, 0 to 5. */
  readonly filled: number;
  readonly prizeStep: number;
  readonly prize: PrizeContents;
  /** Px the record shakes by now. */
  readonly shakePx: number;
  /** The record glows and sparkles. */
  readonly glow: boolean;
  /** One pip to go: the last carries a bouncing arrow. */
  readonly oneMore: boolean;
  /** All five are filled and the prize is waiting to be opened. */
  readonly ready: boolean;
}

/** The record's shake in px for `filled` pips (the whole row is filled: the top of the ladder). */
export function shakeFor(filled: number): number {
  return SHAKE_PX[Math.min(SHAKE_PX.length - 1, Math.max(0, filled))] ?? 0;
}

/** The strip for `save`: the five steps leading to the next prize not yet opened. */
export function stripModel(save: SaveData): StripModel {
  const prizeStep = nextPrizeStep(save);
  const reached = stepsReached(save);
  const pips: Pip[] = [];
  let filled = 0;
  for (let i = PRIZE_EVERY - 1; i >= 0; i--) {
    const step = prizeStep - i;
    const done = step <= reached;
    if (done) filled += 1;
    pips.push({ step, kind: done ? (step <= PATH_HEAD_START ? 'free' : 'filled') : 'empty' });
  }
  return {
    pips,
    filled,
    prizeStep,
    prize: prizeAt(prizeStep) ?? { kind: 'coins' },
    shakePx: shakeFor(filled),
    glow: filled >= GLOW_AT_PIPS,
    oneMore: filled === PRIZE_EVERY - 1,
    ready: filled >= PRIZE_EVERY,
  };
}
