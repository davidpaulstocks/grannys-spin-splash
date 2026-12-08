/**
 * The harmony of a score as the conductor reads it: which chord sounds on a
 * step, whether its third is held back, and what pitch a written note means
 * over that chord. Pure (no Web Audio).
 */

import { compileChords } from './compiledScore';
import type { Metre } from './metre';
import type { PatternEvent } from './pattern';
import { BARS_PER_FORM, type Score } from './score.types';
import {
  bassTone,
  type Chord,
  pitchClass,
  scaleDegree,
  stackedTone,
  suspendChord,
  windowTone,
} from './theory';

export class Harmony {
  private readonly _score: Score;
  private readonly _metre: Metre;
  private readonly _tonic: number;
  /** One chord per half bar across the form, and the same with the third held back. */
  private readonly _chords: readonly Chord[];
  private readonly _suspendedChords: readonly Chord[];
  private _suspended = false;

  constructor(score: Score, metre: Metre) {
    this._score = score;
    this._metre = metre;
    this._tonic = pitchClass(score.tonic);
    this._chords = compileChords(score);
    this._suspendedChords = this._chords.map(suspendChord);
  }

  /** Resolved harmony plays the written chords; unresolved, in a `suspendUntilFull` score, holds every third back as a fourth. */
  setResolved(resolved: boolean): void {
    this._suspended = !resolved && this._score.suspendUntilFull === true;
  }

  /** The chord sounding on `step`; the chord changes at each half bar. */
  chordAt(step: number): Chord {
    const { stepsPerBar, stepsPerHalfBar } = this._metre;
    const halfBar = Math.floor((step % (stepsPerBar * BARS_PER_FORM)) / stepsPerHalfBar);
    const chords = this._suspended ? this._suspendedChords : this._chords;
    return chords[halfBar] as Chord;
  }

  /** The MIDI pitch a written event means on `step`, floored at `floor`; 0 for an unpitched hit. */
  pitchOf(event: PatternEvent, floor: number, step: number): number {
    const harmony = this.chordAt(step);
    switch (event.kind) {
      case 'stack':
        return stackedTone(harmony, event.index, floor) + event.transpose;
      case 'window':
        return windowTone(harmony, event.index, floor) + event.transpose;
      case 'bass':
        return bassTone(harmony, floor) + event.transpose;
      case 'degree':
        return scaleDegree(this._tonic, this._score.mode, event.index, floor) + event.transpose;
      case 'hit':
        return 0;
    }
  }
}
