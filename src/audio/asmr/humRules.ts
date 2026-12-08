/**
 * The rules of the spinners' hum, with no Web Audio: where its pitch sits
 * for a given speed, how much it wavers, and which spinners get one of the
 * few voices. Pure and unit-tested.
 */

import { HUM } from './asmr.data';

/** How far toward "full speed" a charge counts: 1 from `HUM.fullCharge` up. */
export function humProgress(charge: number): number {
  return Math.min(1, Math.max(0, charge / HUM.fullCharge));
}

/**
 * The hum's pitch (midi) for a spinner at `charge` (0..1): an octave below
 * `chordTone` at rest, rising smoothly, exactly `chordTone` at full speed.
 */
export function humPitchMidi(chordTone: number, charge: number): number {
  return chordTone - HUM.restSemitones * (1 - humProgress(charge));
}

/** The vibrato depth in cents: slow and slight at rest, none at full speed (the hum "locks in"). */
export function humVibratoCents(charge: number): number {
  return HUM.vibratoCents * (1 - humProgress(charge));
}

/** A spinner that has been hit: when it last was. */
export interface HumCandidate {
  readonly id: number;
  readonly lastHitMs: number;
}

/**
 * Which spinners get a hum voice: those hit within `HUM.hangMs`, at most
 * `HUM.maxVoices`. A spinner that already has a voice keeps it; the rest go
 * most recently hit first.
 */
export function selectHummers(
  candidates: readonly HumCandidate[],
  holding: ReadonlySet<number>,
  nowMs: number,
): number[] {
  const live = candidates.filter((c) => nowMs - c.lastHitMs <= HUM.hangMs);
  const keeping = live.filter((c) => holding.has(c.id));
  const newcomers = live
    .filter((c) => !holding.has(c.id))
    .sort((a, b) => b.lastHitMs - a.lastHitMs);
  return [...keeping, ...newcomers].slice(0, HUM.maxVoices).map((c) => c.id);
}
