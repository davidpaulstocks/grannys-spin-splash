import { describe, expect, it } from 'vitest';

import {
  bassTone,
  chord,
  chordIntervals,
  isInScale,
  pitchAtOrAbove,
  pitchClass,
  playbackRateFor,
  scaleDegree,
  stackedTone,
  suspendChord,
  tonicChord,
  windowVoicing,
} from '../../src/audio/orchestra/theory';

describe('theory', () => {
  it('parses note names including accidentals', () => {
    expect(pitchClass('C')).toBe(0);
    expect(pitchClass('F#')).toBe(6);
    expect(pitchClass('Bb')).toBe(10);
    expect(() => pitchClass('H')).toThrow();
  });

  it('parses chord symbols, qualities and slash basses', () => {
    expect(chord('G')).toEqual({ root: 7, quality: 'maj', bass: 7 });
    expect(chord('Em')).toEqual({ root: 4, quality: 'min', bass: 4 });
    expect(chord('D/F#')).toEqual({ root: 2, quality: 'maj', bass: 6 });
    expect(chord('Cmaj7').quality).toBe('maj7');
    expect(chord('A7').quality).toBe('dom7');
    expect(chord('Bm7').quality).toBe('min7');
    expect(chord('Dsus4').quality).toBe('sus4');
    expect(() => chord('Gaug')).toThrow();
  });

  it('places a pitch class at or above a floor', () => {
    expect(pitchAtOrAbove(7, 60)).toBe(67);
    expect(pitchAtOrAbove(0, 60)).toBe(60);
    expect(pitchAtOrAbove(11, 60)).toBe(71);
  });

  it('stacks chord tones from the root, with the octave standing in for a missing seventh', () => {
    const g = chord('G');
    expect([0, 1, 2, 3, 4].map((i) => stackedTone(g, i, 55))).toEqual([55, 59, 62, 67, 67]);
    const a7 = chord('A7');
    expect(stackedTone(a7, 3, 57)).toBe(67);
  });

  it('voices successive chords inside one octave so they move by small steps', () => {
    expect(windowVoicing(chord('G'), 55)).toEqual([55, 59, 62]);
    expect(windowVoicing(chord('C'), 55)).toEqual([55, 60, 64]);
    expect(windowVoicing(chord('D'), 55)).toEqual([57, 62, 66]);
  });

  it('uses the slash bass rather than the root', () => {
    expect(bassTone(chord('D/F#'), 31)).toBe(42);
    expect(bassTone(chord('G'), 31)).toBe(31);
  });

  it('resolves scale degrees in major and minor', () => {
    expect([1, 3, 5, 7].map((d) => scaleDegree(7, 'major', d, 67))).toEqual([67, 71, 74, 78]);
    expect([1, 3, 5, 7].map((d) => scaleDegree(9, 'minor', d, 57))).toEqual([57, 60, 64, 67]);
    expect(() => scaleDegree(0, 'major', 8, 60)).toThrow();
  });

  it('knows which notes belong to a key', () => {
    expect(isInScale(66, 7, 'major')).toBe(true); // F# in G major
    expect(isInScale(65, 7, 'major')).toBe(false); // F natural is not
  });

  it('retunes a sample to a target note, correcting for a sharp recording', () => {
    expect(playbackRateFor(69, 69)).toBeCloseTo(1);
    expect(playbackRateFor(81, 69)).toBeCloseTo(2);
    expect(playbackRateFor(69, 69, 100)).toBeCloseTo(Math.pow(2, -1 / 12));
  });

  it('knows the modes that colour a world, each seven notes from its home note', () => {
    const d = pitchClass('D');
    const notes = (mode: Parameters<typeof scaleDegree>[1]): number[] =>
      [1, 2, 3, 4, 5, 6, 7].map((degree) => scaleDegree(d, mode, degree, 62) - 62);
    expect(notes('dorian')).toEqual([0, 2, 3, 5, 7, 9, 10]);
    expect(notes('mixolydian')).toEqual([0, 2, 4, 5, 7, 9, 10]);
    expect(notes('lydian')).toEqual([0, 2, 4, 6, 7, 9, 11]);
    expect(notes('phrygian')).toEqual([0, 1, 3, 5, 7, 8, 10]);
    expect(notes('harmonic')).toEqual([0, 2, 3, 5, 7, 8, 11]);
    expect(notes('hijaz')).toEqual([0, 1, 4, 5, 7, 8, 10]);
  });

  it('parses the richer chords: sixths, suspended seconds and diminished', () => {
    expect(chord('C6').quality).toBe('maj6');
    expect(chord('Dm6').quality).toBe('min6');
    expect(chord('Esus2').quality).toBe('sus2');
    expect(chord('Bdim').quality).toBe('dim');
    expect(stackedTone(chord('C6'), 3, 60)).toBe(69);
  });

  it('gives a key its home chord: minor where the mode has a minor third', () => {
    expect(tonicChord('D', 'dorian').quality).toBe('min');
    expect(tonicChord('C', 'harmonic').quality).toBe('min');
    expect(tonicChord('E', 'phrygian').quality).toBe('min');
    expect(tonicChord('G', 'hijaz').quality).toBe('maj');
    expect(tonicChord('A', 'lydian').quality).toBe('maj');
    expect(tonicChord('C', 'mixolydian').quality).toBe('maj');
  });
});

describe('the suspended third', () => {
  it('turns the third of a major, minor, seventh or sixth chord into the perfect fourth', () => {
    for (const symbol of ['C', 'Cm', 'Cmaj7', 'Cm7', 'C7', 'C6', 'Cm6']) {
      const plain = chordIntervals(chord(symbol));
      const held = chordIntervals(suspendChord(chord(symbol)));
      expect(plain[1] === 3 || plain[1] === 4).toBe(true);
      expect(held[1]).toBe(5);
      // Everything else is untouched.
      expect(held.filter((_, i) => i !== 1)).toEqual(plain.filter((_, i) => i !== 1));
    }
  });

  it('sounds the stacked third as a fourth above the root', () => {
    expect(stackedTone(chord('G'), 1, 55)).toBe(59);
    expect(stackedTone(suspendChord(chord('G')), 1, 55)).toBe(60);
    expect(stackedTone(suspendChord(chord('Am')), 1, 57)).toBe(62);
    // Fifth, seventh and octave are unchanged.
    expect([2, 3, 4].map((i) => stackedTone(suspendChord(chord('A7')), i, 57))).toEqual([
      64, 67, 69,
    ]);
  });

  it('sounds the third inside a windowed voicing as a fourth, wherever the inversion puts it', () => {
    expect(windowVoicing(suspendChord(chord('G')), 55)).toEqual([55, 60, 62]);
    expect(windowVoicing(suspendChord(chord('D')), 55)).toEqual([55, 57, 62]);
  });

  it('leaves slash-chord basses and chords with no third alone', () => {
    expect(bassTone(suspendChord(chord('D/F#')), 31)).toBe(42);
    expect(chordIntervals(suspendChord(chord('Dsus4')))).toEqual(chordIntervals(chord('Dsus4')));
    expect(chordIntervals(suspendChord(chord('Dsus2')))).toEqual(chordIntervals(chord('Dsus2')));
  });

  it('does not change the chord it is given', () => {
    const plain = chord('C');
    suspendChord(plain);
    expect(plain.suspended).toBeUndefined();
    expect(chordIntervals(plain)).toEqual([0, 4, 7]);
  });
});
