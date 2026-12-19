/**
 * What the HUD's path strip shows (pure, unit-tested): one pip for each padlock of the place being
 * worked on, which are filled, and whether the last is the one still to break. At the end of the
 * row stands the place's treasure chest.
 */

import type { SaveData } from '../../../types/save';
import { PADLOCKS } from '../concert.data';
import { placeState } from '../concertState';

export type PipKind = 'filled' | 'empty';

export interface Pip {
  /** The padlock this pip stands for, 1 to 3. */
  readonly step: number;
  readonly kind: PipKind;
}

/** Everything the strip draws from the save. */
export interface StripModel {
  readonly pips: readonly Pip[];
  /** Pips filled, 0 to the padlock count. */
  readonly filled: number;
  /** One pip to go: the last carries a bouncing arrow. */
  readonly oneMore: boolean;
  /** Every padlock is broken (the chest is next). */
  readonly ready: boolean;
}

/** The strip for `save`: the padlocks of place `placeId` (the one the Concert is showing). */
export function stripModel(save: SaveData, placeId: string): StripModel {
  const broken = placeState(save, placeId).padlocks;
  const pips: Pip[] = [];
  for (let step = 1; step <= PADLOCKS; step++) {
    pips.push({ step, kind: step <= broken ? 'filled' : 'empty' });
  }
  return { pips, filled: broken, oneMore: broken === PADLOCKS - 1, ready: broken >= PADLOCKS };
}
