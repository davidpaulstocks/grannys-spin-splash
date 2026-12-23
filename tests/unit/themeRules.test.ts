import { describe, expect, it } from 'vitest';

import { compileSeats } from '../../src/audio/orchestra/compiledScore';
import { soloMidi, soloNotes } from '../../src/audio/orchestra/guestSolo';
import { metreOf } from '../../src/audio/orchestra/metre';
import { chord, isInScale, pitchClass } from '../../src/audio/orchestra/theory';
import { compileChords } from '../../src/audio/orchestra/compiledScore';
import { SCORES } from '../../src/audio/scores';
import { THEME } from '../../src/scenes/carnival/music/build.data';
import { seatPlan } from '../../src/scenes/carnival/music/musicRules';
import {
  NoteGate,
  ThemeCursor,
  chordClasses,
  fitToChord,
  holdFor,
  leadSeatOf,
  noteTime,
  scaleUp,
  stepMidi,
  subGrid,
  themeFloor,
  themeFor,
} from '../../src/scenes/carnival/music/themeRules';

const G_MAJOR = { tonic: 'G', tonicPc: pitchClass('G'), mode: 'major' as const };
const CHILD_MS = 1400;

describe("the player's tune", () => {
  it("the Nth splash plays the Nth note of Granny's theme, and it wraps", () => {
    const notes = themeFor(16);
    const cursor = new ThemeCursor(notes);
    const played: number[] = [];
    for (let n = 0; n < notes.length + 3; n++) {
      const step = cursor.peek(n * CHILD_MS);
      expect(step.kind).toBe('tune');
      if (step.kind === 'tune') played.push(step.index);
      cursor.commit(step, 70, n * CHILD_MS);
    }
    expect(played.slice(0, notes.length)).toEqual(notes.map((_, i) => i));
    expect(played.slice(notes.length)).toEqual([0, 1, 2]);
    expect(cursor.played).toBe(notes.length + 3);
  });

  it('a splash that sounded no note (a limit held it back, or a miss) does not move the tune on', () => {
    const cursor = new ThemeCursor(themeFor(16));
    cursor.commit(cursor.peek(0), 74, 0);
    cursor.peek(CHILD_MS);
    cursor.peek(2 * CHILD_MS);
    const next = cursor.peek(3 * CHILD_MS);
    expect(next.kind === 'tune' && next.index).toBe(1);
  });

  it('quick splashes run up the scale from the tune, ring the top, and the tune carries on after them', () => {
    const cursor = new ThemeCursor(themeFor(16));
    const first = cursor.peek(0);
    const base = stepMidi(first, G_MAJOR, 67, chord('G'), null);
    cursor.commit(first, base, 0);
    const run: number[] = [];
    let top = false;
    for (let i = 1; i <= THEME.runRungs + 2; i++) {
      const step = cursor.peek(i * 150);
      expect(step.kind).toBe('run');
      if (step.kind === 'run') top = step.top;
      const midi = stepMidi(step, G_MAJOR, 67, chord('C'), cursor.base);
      run.push(midi);
      cursor.commit(step, midi, i * 150);
    }
    for (let i = 1; i < THEME.runRungs; i++) expect(run[i]).toBeGreaterThan(run[i - 1] ?? 0);
    for (const m of run) expect(isInScale(m, G_MAJOR.tonicPc, 'major')).toBe(true);
    expect(run.at(-1)).toBe(run.at(-2));
    expect(top).toBe(true);
    const after = cursor.peek(10000);
    expect(after.kind === 'tune' && after.index).toBe(1);
  });

  it('a note a semitone above a chord tone leans onto it; anything else stands', () => {
    const c = chordClasses(chord('C'));
    expect(fitToChord(65, c)).toBe(64); // F over C major: onto E
    expect(fitToChord(62, c)).toBe(62); // D: a ninth, it stands
    expect(fitToChord(71, c)).toBe(71); // B: a major seventh, it stands
    expect(fitToChord(68, chordClasses(chord('G7')))).toBe(67); // A flat over G7: onto G
    expect(fitToChord(67, c)).toBe(67);
  });

  it('runs never leave the key in any mode', () => {
    for (const mode of [
      'major',
      'minor',
      'dorian',
      'lydian',
      'phrygian',
      'harmonic',
      'hijaz',
    ] as const) {
      for (let rung = 1; rung <= THEME.runRungs; rung++)
        expect(isInScale(scaleUp(61, rung, 2, mode), 2, mode), `${mode} ${rung}`).toBe(true);
    }
  });

  it("in every world every note of the theme over every chord is in key or a chord tone, in a phone's register", () => {
    for (const score of SCORES) {
      const m = metreOf(score, score.bpm);
      const tonicPc = pitchClass(score.tonic);
      const key = { tonic: score.tonic, tonicPc, mode: score.mode };
      const floor = themeFloor(67);
      for (const ch of compileChords(score)) {
        const classes = chordClasses(ch);
        for (const note of soloNotes(m.stepsPerBar)) {
          const midi = stepMidi({ kind: 'tune', index: 0, note }, key, floor, ch, null);
          const ok = isInScale(midi, tonicPc, score.mode) || classes.includes(midi % 12);
          expect(ok, `${score.id} ${midi}`).toBe(true);
          expect(midi).toBeGreaterThanOrEqual(THEME.floorMin - 1);
          expect(midi).toBeLessThanOrEqual(THEME.floorMax + 26);
          expect(
            Math.abs(midi - soloMidi(note, score.tonic, score.mode, floor)),
          ).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('a note lands on a fine grid, never more than 60 ms after the splash, in every world', () => {
    for (const score of SCORES) {
      const stepS = metreOf(score, score.bpm).stepSeconds;
      const g = subGrid(stepS);
      expect(g).toBeLessThanOrEqual(THEME.gridMaxS + 1e-9);
      expect(Math.abs(stepS / g - Math.round(stepS / g))).toBeLessThan(1e-6);
      for (let k = 0; k < 40; k++) {
        const splash = 3.17 + k * 0.0371;
        const at = noteTime(splash + 0.012, 1.25, stepS);
        expect(at - splash).toBeGreaterThanOrEqual(0.012 - 1e-9);
        expect(at - splash).toBeLessThanOrEqual(0.06);
        const parts = (at - 1.25) / g;
        expect(Math.abs(parts - Math.round(parts))).toBeLessThan(1e-6);
      }
    }
  });

  it('a held lead holds each note for its written length, within limits', () => {
    expect(holdFor(1, 0.1)).toBe(THEME.holdMinS);
    expect(holdFor(4, 0.156)).toBeCloseTo(0.5616, 3);
    expect(holdFor(16, 0.2)).toBe(THEME.holdMaxS);
  });

  it('keeps notes apart and caps them a bar', () => {
    const gate = new NoteGate();
    expect(gate.allow(1.0, 0)).toBe(true);
    expect(gate.allow(1.03, 0)).toBe(false);
    expect(gate.allow(1.07, 0)).toBe(true);
    const busy = new NoteGate();
    let heard = 0;
    for (let i = 0; i < 30; i++) if (busy.allow(i * 0.07, 0)) heard++;
    expect(heard).toBe(THEME.perBar);
    expect(busy.allow(5, 1)).toBe(true);
  });
});

describe("each place's lead", () => {
  it('every world has one, and it carries a tune: pitched, above the bass, written in scale degrees', () => {
    for (const score of SCORES) {
      for (const low of [false, true]) {
        const plan = seatPlan(score.lineup.length, low);
        const seats = compileSeats(score, plan.total, metreOf(score, score.bpm));
        const lead = leadSeatOf(seats);
        expect(lead, score.id).toBeGreaterThanOrEqual(0);
        const seat = seats[lead];
        expect(seat?.percussive, score.id).toBe(false);
        expect(seat?.part.floor ?? 0, score.id).toBeGreaterThanOrEqual(45);
      }
    }
  });
  it("the Garden's is the flute, whose tune is Granny's theme", () => {
    const garden = SCORES.find((s) => s.id === 'garden');
    if (!garden) throw new Error('no garden');
    const seats = compileSeats(garden, garden.lineup.length, metreOf(garden, garden.bpm));
    expect(seats[leadSeatOf(seats)]?.part.id).toBe('flute');
  });
});
