/**
 * When a treat visits the Concert (pure, injectable random, unit-tested): from 20 s in the Garden
 * and 10 s elsewhere, then one every 18 to 30 s, never two at once. The menaces (the dirt splat,
 * the bloomers and the place's own thieves and blockers) have their own schedule in `enemy/`.
 */

import { TREAT_FIRST_MS, TREAT_GAP_MS } from './concertEvents.data';

/** What this schedule sends. */
export type ConcertEventKind = 'treat';

/** What the schedule needs to know each frame. */
export interface EventInputs {
  /** Milliseconds the place has been played (live time). */
  readonly timeMs: number;
  /** A treat is out now. */
  readonly treatOut: boolean;
}

/** The schedule's memory. */
export interface EventState {
  readonly nextTreatMs: number;
}

/** A random function in [0, 1). */
export type Random = () => number;

/** The schedule of a place that has just opened. */
export function openingEvents(placeIndex: number): EventState {
  return { nextTreatMs: placeIndex === 0 ? TREAT_FIRST_MS.garden : TREAT_FIRST_MS.other };
}

/** One step: what comes now (or null) and the schedule afterwards. */
export function stepEvents(
  s: EventState,
  i: EventInputs,
  random: Random = Math.random,
): { readonly event: ConcertEventKind | null; readonly state: EventState } {
  if (i.timeMs < s.nextTreatMs || i.treatOut) return { event: null, state: s };
  const gap = TREAT_GAP_MS.min + random() * (TREAT_GAP_MS.max - TREAT_GAP_MS.min);
  return { event: 'treat', state: { nextTreatMs: i.timeMs + gap } };
}
