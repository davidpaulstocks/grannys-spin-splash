import { describe, expect, it } from 'vitest';
import { GUEST_VOICES } from '../../src/audio/orchestra/guestSolo.data';
import { soloMidi, soloNotes, soloRun, themeSteps } from '../../src/audio/orchestra/guestSolo';
import { metreOf } from '../../src/audio/orchestra/metre';
import { isInScale, pitchClass } from '../../src/audio/orchestra/theory';
import { ALL_SCORES } from '../../src/audio/scores';
import { GUESTS } from '../../src/scenes/concert/guests/guest.data';

describe('guest solos', () => {
  it('every note of every voice is in the key, for every band', () => {
    for (const score of ALL_SCORES) {
      const { stepsPerBar } = metreOf(score, score.bpm);
      for (const voices of Object.values(GUEST_VOICES)) {
        for (const voice of voices) {
          for (const note of soloNotes(stepsPerBar)) {
            const midi = soloMidi(note, score.tonic, score.mode, voice.floor);
            expect(isInScale(midi, pitchClass(score.tonic), score.mode)).toBe(true);
          }
        }
      }
    }
  });

  it('every guest has a voice, and the theme fits its bars', () => {
    for (const g of GUESTS) expect(GUEST_VOICES[g.id]?.length).toBeGreaterThan(0);
    for (const stepsPerBar of [16, 12]) {
      const notes = soloNotes(stepsPerBar);
      expect(notes.length).toBeGreaterThan(20);
      for (const n of notes) {
        expect(n.step).toBeGreaterThanOrEqual(0);
        expect(n.step + n.steps).toBeLessThanOrEqual(themeSteps(stepsPerBar));
      }
    }
  });

  it('loops the theme to fill the length asked for', () => {
    const run = soloRun(16, 8 * 16 * 2);
    expect(run.length).toBe(soloNotes(16).length * 2);
    expect(Math.max(...run.map((n) => n.step))).toBeLessThan(8 * 16 * 2);
  });
});
