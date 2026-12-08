import { afterEach, describe, expect, it, vi } from 'vitest';

import { Conductor } from '../../src/audio/orchestra/Conductor';
import { gestureSteps, metreOf } from '../../src/audio/orchestra/metre';
import type { OrchestraGraph } from '../../src/audio/orchestra/OrchestraGraph';
import type { Score } from '../../src/audio/orchestra/score.types';
import { resolveScore, SCORES } from '../../src/audio/scores';
import { BARS_PER_FORM } from '../../src/audio/orchestra/score.types';
import { JIG_SCORE, SLOW_TWELVE_EIGHT_SCORE, WALTZ_SCORE } from '../fixtures/metreScores';

interface Played {
  readonly instrument: string;
  readonly midi: number;
  readonly when: number;
  readonly holdSeconds: number | undefined;
}

/** Runs a score for eight bars at full charge and records every note, with humanising turned off. */
function perform(score: Score, resolved = true, flags = { frenzy: false, finale: false }) {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const played: Played[] = [];
  const bank = {
    play: (
      _c: unknown,
      _d: unknown,
      instrument: string,
      midi: number,
      when: number,
      o: { holdSeconds?: number },
    ) => played.push({ instrument, midi, when, holdSeconds: o.holdSeconds }),
  };
  const graph = { channel: () => ({}), duck: () => undefined } as unknown as OrchestraGraph;
  const conductor = new Conductor(score, bank);
  conductor.setResolved(resolved);
  const charges = new Array<number>(conductor.seatCount).fill(1);
  const steps = conductor.metre.stepsPerBar * BARS_PER_FORM;
  for (let step = 0; step < steps; step++) {
    const time = conductor.timeOfStep(step, 0);
    conductor.scheduleStep({} as BaseAudioContext, graph, step, time, { charges, ...flags });
  }
  return { played, conductor };
}

/** The step a note landed on, given the conductor's own clock. */
function stepsOf(played: readonly Played[], instrument: string, stepSeconds: number): number[] {
  return played
    .filter((note) => note.instrument === instrument)
    .map((note) => Math.round(note.when / stepSeconds));
}

afterEach(() => vi.restoreAllMocks());

describe('metre', () => {
  it('defaults to sixteen steps a bar and four a beat', () => {
    const metre = metreOf({}, 120);
    expect(metre.stepsPerBar).toBe(16);
    expect(metre.stepsPerBeat).toBe(4);
    expect(metre.stepSeconds).toBeCloseTo(0.125);
    expect(metre.swings).toBe(true);
  });

  it('works step length as 60 / bpm / stepsPerBeat', () => {
    expect(metreOf({ stepsPerBar: 12, stepsPerBeat: 4 }, 120).stepSeconds).toBeCloseTo(0.125);
    expect(metreOf({ stepsPerBar: 12, stepsPerBeat: 6 }, 60).stepSeconds).toBeCloseTo(1 / 6);
    expect(metreOf({ stepsPerBar: 12, stepsPerBeat: 3 }, 90).stepSeconds).toBeCloseTo(2 / 9);
  });

  it('counts beats in a bar: three in 3/4, two in 6/8, four in 12/8', () => {
    expect(metreOf({ stepsPerBar: 12, stepsPerBeat: 4 }, 100).beatsPerBar).toBe(3);
    expect(metreOf({ stepsPerBar: 12, stepsPerBeat: 6 }, 100).beatsPerBar).toBe(2);
    expect(metreOf({ stepsPerBar: 12, stepsPerBeat: 3 }, 100).beatsPerBar).toBe(4);
  });

  it('refuses a grid whose bar does not hold whole beats', () => {
    expect(() => metreOf({ stepsPerBar: 12, stepsPerBeat: 5 }, 100)).toThrow();
    expect(() => metreOf({ stepsPerBar: 11, stepsPerBeat: 1 }, 100)).toThrow();
  });

  it('swings only on a sixteen-step grid', () => {
    expect(metreOf({ stepsPerBar: 12 }, 100).swings).toBe(false);
    expect(metreOf({ stepsPerBar: 16 }, 100).swings).toBe(true);
  });

  it('keeps quick runs a quarter of a beat apart in any metre', () => {
    const jig = metreOf({ stepsPerBar: 12, stepsPerBeat: 6 }, 60);
    expect(jig.gestureSeconds).toBeCloseTo(0.25);
    expect(gestureSteps(jig, 6)).toBe(9);
    expect(gestureSteps(metreOf({}, 120), 6)).toBe(6);
  });
});

describe('the conductor in other metres', () => {
  it('lands a 3/4 bass on the written steps, each bar', () => {
    const { played, conductor } = perform(WALTZ_SCORE);
    const bass = stepsOf(played, 'bass_pizz', conductor.stepSeconds);
    const expected = Array.from({ length: BARS_PER_FORM }, (_, bar) => [bar * 12, bar * 12 + 6]);
    expect(bass).toEqual(expected.flat());
  });

  it('lands a 6/8 bass on the beats, six steps apart, and the drum twice a bar', () => {
    const { played, conductor } = perform(JIG_SCORE);
    const bass = stepsOf(played, 'bass_pizz', conductor.stepSeconds);
    expect(bass.slice(0, 4)).toEqual([0, 6, 12, 18]);
    // The tambourine's eighth-note pattern is written separately; the drum plays on 0, 3, 6, 9.
    const drum = stepsOf(played, 'snare', conductor.stepSeconds);
    expect(drum.slice(0, 4)).toEqual([0, 3, 6, 9]);
  });

  it('lands 12/8 notes on every beat of its four', () => {
    const { played, conductor } = perform(SLOW_TWELVE_EIGHT_SCORE);
    expect(stepsOf(played, 'bass_pizz', conductor.stepSeconds).slice(0, 4)).toEqual([0, 3, 6, 9]);
  });

  it('plays eight bars of every fixture without throwing, including the finale and the frenzy', () => {
    for (const score of [WALTZ_SCORE, JIG_SCORE, SLOW_TWELVE_EIGHT_SCORE]) {
      expect(() => perform(score, true, { frenzy: true, finale: true })).not.toThrow();
    }
  });

  it('times steps without swing in 12 steps, and with swing in 16', () => {
    const waltz = new Conductor(WALTZ_SCORE, { play: () => undefined });
    expect(waltz.timeOfStep(2, 0)).toBeCloseTo(2 * waltz.stepSeconds);
    const swung = new Conductor(
      { ...resolveScore('garden'), swing: 0.2 },
      { play: () => undefined },
    );
    // Step 2 is the off-beat eighth of a sixteen-step bar: late by swing x one beat.
    expect(swung.timeOfStep(2, 0)).toBeCloseTo(2 * swung.stepSeconds + 0.2 * 4 * swung.stepSeconds);
  });

  it('changes chord at the half bar, six steps in', () => {
    const { conductor } = perform(WALTZ_SCORE);
    expect(conductor.chordAt(5).root).toBe(0);
    expect(conductor.chordAt(6).root).toBe(5);
    expect(conductor.chordAt(12).root).toBe(7);
    expect(conductor.chordAt(18).root).toBe(0);
  });

  it('rejects a score whose bars do not fit its grid', () => {
    const garden = resolveScore('garden');
    const bad: Score = { ...WALTZ_SCORE, seats: garden.seats, lineup: garden.lineup };
    expect(() => new Conductor(bad, { play: () => undefined })).toThrow();
  });

  it('gives every shipped score a legal metre: sixteen steps by default, or twelve in 3, 4 or 6', () => {
    for (const score of SCORES) {
      const metre = new Conductor(score, { play: () => undefined }).metre;
      if (metre.stepsPerBar === 16) expect(metre.stepsPerBeat, score.id).toBe(4);
      else {
        expect(metre.stepsPerBar, score.id).toBe(12);
        expect([3, 4, 6], score.id).toContain(metre.stepsPerBeat);
      }
    }
    const ship = new Conductor(resolveScore('ship'), { play: () => undefined }).metre;
    expect(ship.stepsPerBar).toBe(12);
    expect(ship.stepsPerBeat).toBe(6);
    expect(resolveScore('garden').stepsPerBar).toBeUndefined();
  });
});

describe('harmony that resolves', () => {
  /** The pad plays the chord's third on step 0 of each bar. */
  function padPitches(score: Score, resolved: boolean): number[] {
    return perform(score, resolved)
      .played.filter((note) => note.instrument === 'cello_sus')
      .map((note) => note.midi);
  }

  it('plays the written third when resolved, the default', () => {
    // The pad's note is the chord's third, floored at 48: E (52) over the C chord.
    const pitches = padPitches(WALTZ_SCORE, true);
    expect(pitches[0]).toBe(52);
  });

  it('plays the fourth above the root while unresolved, only for a score that asks', () => {
    expect(padPitches(WALTZ_SCORE, false)[0]).toBe(53);
    const plain = { ...WALTZ_SCORE, suspendUntilFull: false };
    expect(padPitches(plain, false)[0]).toBe(52);
  });
});
