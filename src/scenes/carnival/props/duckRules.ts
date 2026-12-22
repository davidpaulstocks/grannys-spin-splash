/** The rubber duck (pure): the rising squeak scale, when it turns giant and goes back, and its size. */

import { DUCK } from './fixture.data';

export interface DuckState {
  /** Squeaks since the duck was last small (counts to `giantAt`, then the giant's own hits). */
  squeaks: number;
  giant: boolean;
  lastAt: number;
  /** Squeaks in the session, for the best. */
  total: number;
}

export function newDuck(): DuckState {
  return { squeaks: 0, giant: false, lastAt: -Infinity, total: 0 };
}

/** What a hit did. */
export type SqueakResult =
  | { readonly kind: 'none' }
  | { readonly kind: 'squeak'; readonly semitones: number; readonly step: number }
  | { readonly kind: 'giant' }
  | { readonly kind: 'honk'; readonly semitones: number }
  | { readonly kind: 'shrink' };

/** A press of water at `now` ms. The tenth squeak is the one that turns it giant. */
export function squeak(d: DuckState, now: number): SqueakResult {
  if (now - d.lastAt < DUCK.gapMs) return { kind: 'none' };
  d.lastAt = now;
  d.total++;
  d.squeaks++;
  if (d.giant) {
    if (d.squeaks >= DUCK.giantHits) {
      d.giant = false;
      d.squeaks = 0;
      return { kind: 'shrink' };
    }
    return { kind: 'honk', semitones: -12 + (d.squeaks % 3) * -2 };
  }
  if (d.squeaks >= DUCK.giantAt) {
    d.giant = true;
    d.squeaks = 0;
    return { kind: 'giant' };
  }
  const step = d.squeaks - 1;
  return { kind: 'squeak', semitones: DUCK.scale[step] ?? 0, step };
}

/** The duck's width on screen, px. */
export function duckWidth(d: DuckState): number {
  return DUCK.smallPx * (d.giant ? DUCK.giantMul : 1);
}

/** The frequency of a squeak `semitones` above the base note. */
export function squeakHz(semitones: number): number {
  return DUCK.baseHz * Math.pow(2, semitones / 12);
}
