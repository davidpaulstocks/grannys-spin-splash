/**
 * When something visits the Concert (pure, injectable random, unit-tested): treats from 20 s in the
 * Garden; the first thief once the Garden has six musicians; Dry-lings from the Kitchen; Sir
 * Blowdry when a place's last padlock is due, from the Kitchen. Never two menaces at once, and a
 * menace comes 25 to 40 s after the one before.
 */

import {
  DRYLING_FROM_PLACE,
  DRYLING_SHARE,
  GARDEN_THIEF_SEATS,
  MENACE_FIRST_MS,
  MENACE_GAP_MS,
  TREAT_FIRST_MS,
  TREAT_GAP_MS,
} from './concertEvents.data';

/** What can come. */
export type ConcertEventKind = 'treat' | 'thief' | 'small' | 'boss';

/** What the schedule needs to know each frame. */
export interface EventInputs {
  /** The place's index on the journey (the Garden is 0). */
  readonly placeIndex: number;
  /** Musicians on stage. */
  readonly seated: number;
  /** The place's last padlock is the next to break. */
  readonly lastPadlockDue: boolean;
  /** Milliseconds the place has been played (live time). */
  readonly timeMs: number;
  /** A thief, blocker, Dry-ling or Sir Blowdry is out now. */
  readonly menaceOut: boolean;
  /** A treat is out now. */
  readonly treatOut: boolean;
}

/** The schedule's memory. */
export interface EventState {
  readonly nextTreatMs: number;
  readonly nextMenaceMs: number;
  readonly bossSent: boolean;
  readonly menaceWasOut: boolean;
}

/** A random function in [0, 1). */
export type Random = () => number;

function between(range: { readonly min: number; readonly max: number }, random: Random): number {
  return range.min + random() * (range.max - range.min);
}

/** The schedule of a place that has just opened. */
export function openingEvents(placeIndex: number, random: Random = Math.random): EventState {
  const first = placeIndex === 0 ? TREAT_FIRST_MS.garden : TREAT_FIRST_MS.other;
  return {
    nextTreatMs: first,
    nextMenaceMs: MENACE_FIRST_MS + random() * (MENACE_GAP_MS.max - MENACE_GAP_MS.min),
    bossSent: false,
    menaceWasOut: false,
  };
}

/** True when `kind` may come in a place at `placeIndex` with `seated` musicians. */
export function mayCome(kind: ConcertEventKind, i: EventInputs): boolean {
  if (kind === 'treat') return true;
  if (kind === 'thief') return i.placeIndex > 0 || i.seated >= GARDEN_THIEF_SEATS;
  return i.placeIndex >= DRYLING_FROM_PLACE;
}

/** One step: who comes now (or null) and the schedule afterwards. */
export function stepEvents(
  s: EventState,
  i: EventInputs,
  random: Random = Math.random,
): { readonly event: ConcertEventKind | null; readonly state: EventState } {
  let state = s;
  // A menace that has just left starts the gap before the next.
  if (s.menaceWasOut && !i.menaceOut) {
    state = { ...state, nextMenaceMs: i.timeMs + between(MENACE_GAP_MS, random) };
  }
  state = { ...state, menaceWasOut: i.menaceOut };
  if (!i.menaceOut) {
    if (i.lastPadlockDue && !s.bossSent && mayCome('boss', i)) {
      const next = i.timeMs + between(MENACE_GAP_MS, random);
      return { event: 'boss', state: { ...state, bossSent: true, nextMenaceMs: next } };
    }
    if (i.timeMs >= state.nextMenaceMs && !i.lastPadlockDue) {
      const small = mayCome('small', i) && random() < DRYLING_SHARE;
      const event: ConcertEventKind | null = small ? 'small' : mayCome('thief', i) ? 'thief' : null;
      if (event) {
        const next = i.timeMs + between(MENACE_GAP_MS, random);
        return { event, state: { ...state, nextMenaceMs: next } };
      }
    }
  }
  if (i.timeMs >= state.nextTreatMs && !i.treatOut) {
    return {
      event: 'treat',
      state: { ...state, nextTreatMs: i.timeMs + between(TREAT_GAP_MS, random) },
    };
  }
  return { event: null, state };
}
