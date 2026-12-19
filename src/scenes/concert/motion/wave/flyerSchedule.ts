/** When a wave or a single thrown musician is sent (pure, unit-tested). */

import { EARLY_WAVE_GAP_MS, EARLY_WAVES_UNTIL_MS } from '../early/early.data';
import {
  FIRST_SINGLE_MS,
  FIRST_WAVE_MS,
  SINGLES_FROM_PLACE,
  SINGLE_GAP_MS,
  WAVE_GAP_MS,
} from './flyer.data';

/** What the schedule remembers. */
export interface FlyerClock {
  readonly nextWaveMs: number;
  readonly nextSingleMs: number;
  /** The Garden's: its small early waves come at the first minutes' rhythm until `EARLY_WAVES_UNTIL_MS`. */
  readonly early: boolean;
  /** How many waves have been sent (the early waves' sizes follow it). */
  readonly waveNo: number;
}

/** The schedule of a place that has just opened. */
export function openingFlyers(placeIndex: number): FlyerClock {
  return {
    nextWaveMs: placeIndex === 0 ? FIRST_WAVE_MS.garden : FIRST_WAVE_MS.other,
    nextSingleMs: placeIndex >= SINGLES_FROM_PLACE ? FIRST_SINGLE_MS : Number.POSITIVE_INFINITY,
    early: placeIndex === 0,
    waveNo: 0,
  };
}

/** What each frame tells the schedule. */
export interface FlyerInputs {
  readonly playMs: number;
  /** A menace, offer, climax, bus, guest or front is on, or the first minutes' ladder holds events back. */
  readonly blocked: boolean;
  readonly waveOut: boolean;
  readonly singleOut: boolean;
}

/** One step: what to send now (a due event waits while blocked) and the schedule after. */
export function stepFlyers(
  c: FlyerClock,
  i: FlyerInputs,
  rand: () => number,
): { readonly send: 'wave' | 'single' | null; readonly clock: FlyerClock } {
  if (i.blocked || i.waveOut) return { send: null, clock: c };
  if (i.playMs >= c.nextWaveMs) {
    const g = c.early && i.playMs < EARLY_WAVES_UNTIL_MS ? EARLY_WAVE_GAP_MS : WAVE_GAP_MS;
    const gap = g.min + rand() * (g.max - g.min);
    // A single never lands on the heels of a wave.
    return {
      send: 'wave',
      clock: {
        ...c,
        nextWaveMs: i.playMs + gap,
        nextSingleMs: Math.max(c.nextSingleMs, i.playMs + gap / 2),
        waveNo: c.waveNo + 1,
      },
    };
  }
  if (i.playMs >= c.nextSingleMs && !i.singleOut) {
    const gap = SINGLE_GAP_MS.min + rand() * (SINGLE_GAP_MS.max - SINGLE_GAP_MS.min);
    return { send: 'single', clock: { ...c, nextSingleMs: i.playMs + gap } };
  }
  return { send: null, clock: c };
}
