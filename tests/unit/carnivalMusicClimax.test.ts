import { describe, expect, it } from 'vitest';

import { soloNotes, themeSteps } from '../../src/audio/orchestra/guestSolo';
import {
  chordIntervals,
  isInScale,
  pitchClass,
  tonicChord,
} from '../../src/audio/orchestra/theory';
import { SCORES } from '../../src/audio/scores';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  cadenceStep,
  heartGrid,
  homecoming,
  intoRange,
  rollCallGain,
  rollCallOrder,
  rollCallPitches,
  rollCallTiming,
  themeNote,
} from '../../src/scenes/carnival/music/climaxRules';
import { cadenceMsFor, rollCallPlaces } from '../../src/scenes/carnival/music/climaxTiming';
import { CLIMAX } from '../../src/scenes/carnival/music/music.data';
import { singerVoice } from '../../src/scenes/carnival/music/singers';

describe('the cadence', () => {
  it('lands on a beat, at least the shortest tutti after the burst, near the tally end', () => {
    // The Garden: 96 BPM, a step 156 ms, four a beat; 2.25 s after a burst on step 3 the next beat (step 20)
    // would be 0.4 s late, so the chord lands on the beat before (step 16, 2.03 s after the burst).
    expect(cadenceStep(3, 2250, 0.15625, 4)).toBe(16);
    // Every world's chord is down by 2.55 s, before the win moment's stamp at 2.68 s, unless the shortest tutti needs longer.
    for (const step of [0.087, 0.11, 0.144, 0.15625, 0.188, 0.208]) {
      for (const beat of [3, 4, 6]) {
        for (const burst of [0, 1, 5, 13]) {
          const c = cadenceStep(burst, 2250, step, beat);
          expect(c % beat).toBe(0);
          const late = (c - burst) * step;
          const shortest =
            (Math.ceil((burst + CLIMAX.minTuttiBeats * beat) / beat) * beat - burst) * step;
          expect(late <= 2.55 + 1e-9 || late <= shortest + 1e-9).toBe(true);
        }
      }
    }
    expect(cadenceStep(3, 0, 0.15625, 4) - 3).toBeGreaterThanOrEqual(CLIMAX.minTuttiBeats * 4);
    for (const at of [0, 5, 17, 33]) expect(cadenceStep(at, 2250, 0.11, 4) % 4).toBe(0);
  });
  it("lands with the end-of-place moment's tally, or the old FREE! screen's", () => {
    expect(cadenceMsFor(true)).toBe(1580); // 900 ms burst hold + 680 ms coin (compressed after playtest 25f)
    expect(cadenceMsFor(false)).toBe(5600);
  });
});

describe("the singer's homecoming", () => {
  it('takes the end of the theme, moved to end on the cadence, then the home note on it', () => {
    for (const stepsPerBar of [16, 12]) {
      const notes = homecoming(stepsPerBar, 100, 124, 12);
      const last = notes.at(-1);
      expect(last).toMatchObject({ step: 124, steps: 12, degree: 1, octave: 1 });
      const tail = notes.slice(0, -1);
      expect(tail.length).toBeGreaterThan(0);
      for (const n of tail) {
        expect(n.step).toBeGreaterThanOrEqual(100);
        expect(n.step + n.steps).toBeLessThanOrEqual(124);
      }
      const end = tail.at(-1);
      expect((end?.step ?? 0) + (end?.steps ?? 0)).toBe(124);
      const steps = tail.map((n) => n.step);
      expect([...steps].sort((a, b) => a - b)).toEqual(steps);
    }
  });
  it('never asks for more than the whole theme, and a cadence on the burst gives only the home note', () => {
    expect(homecoming(16, 0, 10_000, 4).length).toBe(soloNotes(16).length + 1);
    expect(homecoming(16, 50, 50, 4)).toHaveLength(1);
    expect(themeSteps(16)).toBe(128);
  });
  it('the cage plays the tune a note at a time and wraps', () => {
    const notes = soloNotes(16);
    expect(themeNote(16, 0)).toEqual(notes[0]);
    expect(themeNote(16, notes.length)).toEqual(notes[0]);
  });
});

describe("the cage's heartbeat", () => {
  it('quickens from every two beats to every beat to every half beat as its ring runs out', () => {
    expect(heartGrid(0, 4)).toBe(8);
    expect(heartGrid(0.5, 4)).toBe(4);
    expect(heartGrid(0.95, 4)).toBe(2);
    expect(heartGrid(1, 4)).toBe(2);
    expect(heartGrid(1, 1)).toBeGreaterThanOrEqual(1);
  });
});

describe('the roll-call', () => {
  it('calls the singers already freed in journey order, the new one last', () => {
    expect(rollCallOrder([4, 0, 2, 2], 3)).toEqual([0, 2, 4, 3]);
    expect(rollCallOrder([1], 1)).toEqual([1]);
    const save = { carnivalFreed: { garden: 3, kitchen: 2, workshop: 3 } };
    expect(rollCallPlaces(save, 'workshop')).toEqual(['garden', 'kitchen', 'workshop']);
    expect(rollCallPlaces({}, 'garden')).toEqual(['garden']);
  });
  it('every place has a singer; a drum or a shaker cannot carry a tune', () => {
    for (const p of MAP_PLACES) expect(singerVoice(p.id)).not.toBeNull();
    expect(singerVoice('garden')).toMatchObject({ instrument: 'flute_sus', pitched: true });
    for (const id of ['funfair', 'stadium', 'desert', 'beach'])
      expect(singerVoice(id)?.pitched).toBe(false);
    expect(singerVoice('nowhere')).toBeNull();
  });
  it("is a run up the home chord in every world, ending on the home note, each note in its voice's range", () => {
    const voices = MAP_PLACES.map((p) => singerVoice(p.id)).filter((v) => v !== null);
    for (const score of SCORES) {
      const chord = tonicChord(score.tonic, score.mode);
      const pcs = new Set(
        chordIntervals(chord)
          .slice(0, 3)
          .map((i) => (chord.root + i) % 12),
      );
      for (const n of [1, 2, 5, 10, voices.length]) {
        const group = voices.slice(voices.length - n);
        const pitches = rollCallPitches(group, score.tonic, score.mode);
        group.forEach((v, i) => {
          const midi = pitches[i] ?? -1;
          if (!v.pitched) return expect(midi).toBe(0);
          expect(pcs.has(midi % 12)).toBe(true);
          expect(isInScale(midi, pitchClass(score.tonic), score.mode)).toBe(true);
          expect(midi).toBe(intoRange(midi, v.floor));
        });
        const last = group.at(-1);
        if (last?.pitched) expect((pitches.at(-1) ?? 0) % 12).toBe(pitchClass(score.tonic));
      }
    }
  });
  it('spreads the run so a long one stays short, holds each note to the end, and softens a big chord', () => {
    const one = rollCallTiming(1, 0.15);
    expect(one.holds).toEqual([CLIMAX.rollCall.ringMs / 1000]);
    const many = rollCallTiming(24, 0.15);
    expect(many.gap).toBeGreaterThanOrEqual(CLIMAX.rollCall.minGapMs / 1000);
    expect(many.gap * 23).toBeLessThan(1.3);
    expect([...many.holds].sort((a, b) => b - a)).toEqual(many.holds);
    expect(rollCallTiming(3, 0.1).gap).toBeLessThanOrEqual(0.1);
    expect(rollCallGain(24)).toBeLessThan(rollCallGain(4));
    expect(rollCallGain(1)).toBe(rollCallGain(2));
  });
});
