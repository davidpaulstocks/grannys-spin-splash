/**
 * The tick ladder (pure, unit-tested): what each peg of the spin sings. The pegs climb the band's
 * five-note scale through the fast part, and the last four step down it and stop one short of the home
 * note, which is never played: the landing chord supplies it. A slower peg is a louder one.
 */

import {
  chordIntervals,
  pitchAtOrAbove,
  pitchClass,
  scaleDegree,
  tonicChord,
  type Mode,
} from '../../../../audio/orchestra/theory';
import { BRIGHT } from '../../feel/feelRules';

/** The ladder's lowest home note is at or above this MIDI note. */
export const LADDER_FLOOR = 67;
/** How many pegs step down at the end. */
export const DOWN_STEPS = 4;
const OCTAVE = 12;
/** The five-note scale without its home note, by degree: 2 3 5 6 where the mode has a bright third, 3 4 5 7 where it is dark. */
const BRIGHT_DEGREES = [2, 3, 5, 6] as const;
const DARK_DEGREES = [3, 4, 5, 7] as const;
/** A gap at or under `fastMs` is the quietest peg, at or over `slowMs` the loudest. */
const LEVEL = { fastMs: 55, slowMs: 350, quiet: 0.35 } as const;

export interface LadderTick {
  /** From now, ms. */
  readonly atMs: number;
  readonly midi: number;
  /** 0 to 1. */
  readonly level: number;
}

/** The ladder's rungs for a key, lowest first: two octaves, the home note left out. */
export function ladderNotes(tonic: string, mode: Mode): number[] {
  const degrees = BRIGHT.includes(mode) ? BRIGHT_DEGREES : DARK_DEGREES;
  const low = degrees.map((d) => scaleDegree(pitchClass(tonic), mode, d, LADDER_FLOOR));
  return [...low, ...low.map((m) => m + OCTAVE)];
}

/** What each peg sings; `times` are the pegs' times from now, ms, in order (those already past are left out). */
export function tickLadder(times: readonly number[], tonic: string, mode: Mode): LadderTick[] {
  const due = times.filter((t) => t >= 0);
  const notes = ladderNotes(tonic, mode);
  const down = notes.slice(-DOWN_STEPS).reverse();
  const climbing = Math.max(0, due.length - DOWN_STEPS);
  return due.map((atMs, i) => {
    const gap = i > 0 ? atMs - (due[i - 1] ?? 0) : (due[1] ?? LEVEL.slowMs) - atMs;
    const slow = Math.min(1, Math.max(0, (gap - LEVEL.fastMs) / (LEVEL.slowMs - LEVEL.fastMs)));
    const midi =
      i < climbing
        ? notes[Math.floor((i * notes.length) / climbing)]
        : down[DOWN_STEPS - (due.length - i)];
    return { atMs, midi: midi ?? LADDER_FLOOR, level: LEVEL.quiet + (1 - LEVEL.quiet) * slow };
  });
}

/** The landing chord in a key: a low home note, then the home chord and its octave from `LADDER_FLOOR` up. */
export function landingChord(tonic: string, mode: Mode): number[] {
  const home = pitchAtOrAbove(pitchClass(tonic), LADDER_FLOOR);
  const chord = chordIntervals(tonicChord(tonic, mode)).map((iv) => home + iv);
  return [home - OCTAVE * 2, ...chord, home + OCTAVE];
}

/** The Big Win's landings and the wheel's rim: do, mi, sol, do. */
export function landingNote(n: 1 | 2 | 3 | 4, tonic: string, mode: Mode): number {
  return landingChord(tonic, mode)[n] ?? LADDER_FLOOR;
}
