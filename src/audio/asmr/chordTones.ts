/**
 * The pitches of a chord across the keyboard, and the one nearest a place on
 * it: what a splash is tuned to, so water always lands in key. Pure.
 */

import { chordIntervals, type Chord } from '../orchestra/theory';
import { CHORD_PITCH_HIGH, CHORD_PITCH_LOW, FALLBACK_CHORD_PITCH_CLASSES } from './asmr.data';

const SEMITONES_PER_OCTAVE = 12;

/** Every MIDI pitch from `low` to `high` whose pitch class is one of `classes`. */
export function pitchesOfClasses(
  classes: readonly number[],
  low = CHORD_PITCH_LOW,
  high = CHORD_PITCH_HIGH,
): number[] {
  const wanted = new Set(
    classes.map(
      (pc) => ((pc % SEMITONES_PER_OCTAVE) + SEMITONES_PER_OCTAVE) % SEMITONES_PER_OCTAVE,
    ),
  );
  const pitches: number[] = [];
  for (let midi = low; midi <= high; midi++) {
    if (wanted.has(midi % SEMITONES_PER_OCTAVE)) pitches.push(midi);
  }
  return pitches;
}

/** Every pitch of `chord` (root, third, fifth and the rest) from low to high. */
export function chordPitches(chord: Chord): number[] {
  return pitchesOfClasses(chordIntervals(chord).map((interval) => chord.root + interval));
}

/** The pitches offered when no chord is sounding. */
export function fallbackPitches(): number[] {
  return pitchesOfClasses(FALLBACK_CHORD_PITCH_CLASSES);
}

/** The pitch in `pitches` nearest `home`; the lower one on a tie; `home` itself when there are none. */
export function nearestChordTone(pitches: readonly number[], home: number): number {
  let best = home;
  let bestDistance = Infinity;
  for (const pitch of pitches) {
    const distance = Math.abs(pitch - home);
    if (distance < bestDistance) {
      best = pitch;
      bestDistance = distance;
    }
  }
  return best;
}
