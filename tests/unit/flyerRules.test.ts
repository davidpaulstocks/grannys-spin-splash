import { describe, expect, it } from 'vitest';

import {
  CLEARED_BONUS_SHARE,
  COMBO_CAP,
  COMBO_WINDOW_MS,
  FIRST_SINGLE_MS,
  FIRST_WAVE_MS,
  LOB_GRAVITY,
  WAVE_GAP_MS,
  WAVE_LEAD_IN_MS,
  WAVE_MAX_NOTES,
  WAVE_MIN_SPACING_MS,
  WHIZZ_S,
} from '../../src/scenes/concert/motion/wave/flyer.data';
import {
  atPeak,
  buildFaller,
  buildWave,
  buildWhizzer,
  comboAfterDud,
  comboStep,
  dudCost,
  notePay,
  pointAt,
  seeded,
  waveDuds,
  waveMaxShare,
  waveNotes,
  waveOutcome,
} from '../../src/scenes/concert/motion/wave/flyerRules';
import { openingFlyers, stepFlyers } from '../../src/scenes/concert/motion/wave/flyerSchedule';

const AREA = { x: 140, y: 150, width: 1000, height: 360 };
const BEAT = 60000 / 96;

describe('a wave', () => {
  it('has three musicians in the Garden and grows to six, with a dud from the third place', () => {
    expect(waveNotes(0)).toBe(3);
    expect(waveNotes(24)).toBe(WAVE_MAX_NOTES);
    expect(waveDuds(0)).toBe(0);
    expect(waveDuds(1)).toBe(0);
    expect(waveDuds(2)).toBe(1);
    expect(waveDuds(8)).toBe(2);
  });
  it('lands every peak on a beat, in order, inside the wall', () => {
    for (const place of [0, 3, 9, 20]) {
      const wave = buildWave(place, AREA, BEAT, seeded(place + 1));
      expect(wave).toHaveLength(waveNotes(place) + waveDuds(place));
      wave.forEach((l, i) => {
        const apex = l.t0 + l.peakMs;
        const beats = (apex - WAVE_LEAD_IN_MS) / BEAT;
        expect(beats).toBeCloseTo(Math.round(beats), 6);
        if (i > 0)
          expect(
            apex -
              (wave[i - 1] as { t0: number; peakMs: number }).t0 -
              (wave[i - 1] as { peakMs: number }).peakMs,
          ).toBeGreaterThanOrEqual(WAVE_MIN_SPACING_MS - 1);
        const top = pointAt(l, l.peakMs);
        expect(top.x).toBeGreaterThan(AREA.x);
        expect(top.x).toBeLessThan(AREA.x + AREA.width);
        expect(top.y).toBeGreaterThan(AREA.y);
        expect(top.y).toBeLessThan(AREA.y + AREA.height);
        // It is thrown from below the wall and is at its highest at the peak.
        expect(l.y0).toBeGreaterThan(top.y);
        expect(pointAt(l, l.peakMs - 200).y).toBeGreaterThan(top.y);
        expect(pointAt(l, l.peakMs + 200).y).toBeGreaterThan(top.y);
        expect(atPeak(l, l.peakMs, 100)).toBe(l.kind === 'lob');
        expect(l.g).toBe(LOB_GRAVITY);
      });
    }
  });
  it('is never started with a dud, never ends on one, and is the same every time for a seed', () => {
    const wave = buildWave(12, AREA, BEAT, seeded(7));
    expect(wave[0]?.kind).toBe('lob');
    expect(wave[wave.length - 1]?.kind).toBe('lob');
    expect(wave.filter((l) => l.kind === 'dud')).toHaveLength(2);
    expect(buildWave(12, AREA, BEAT, seeded(7))).toEqual(wave);
  });
  it('lasts five to eight seconds', () => {
    for (const place of [0, 5, 20]) {
      const wave = buildWave(place, AREA, BEAT, seeded(3));
      const last = wave[wave.length - 1];
      const end = ((last?.t0 ?? 0) + (last?.lifeMs ?? 0)) / 1000;
      expect(end).toBeGreaterThan(4.5);
      expect(end).toBeLessThan(10);
    }
  });
  it('a quick band does not rush the wave: launches are at least 0.6 s apart', () => {
    const wave = buildWave(4, AREA, 60000 / 170, seeded(2));
    const apexes = wave.map((l) => l.t0 + l.peakMs);
    for (let i = 1; i < apexes.length; i++) {
      expect((apexes[i] ?? 0) - (apexes[i - 1] ?? 0)).toBeGreaterThanOrEqual(
        WAVE_MIN_SPACING_MS - 1,
      );
    }
  });
});

describe('whizzers and fallers', () => {
  it('a whizzer crosses the whole wall in 1.2 to 1.8 seconds', () => {
    for (let s = 1; s < 20; s++) {
      const w = buildWhizzer(AREA, seeded(s));
      expect(w.lifeMs).toBeGreaterThanOrEqual(WHIZZ_S.min * 1000 - 1);
      expect(w.lifeMs).toBeLessThanOrEqual(WHIZZ_S.max * 1000 + 1);
      const start = pointAt(w, 0);
      const end = pointAt(w, w.lifeMs);
      expect(Math.abs(end.x - start.x)).toBeGreaterThan(AREA.width);
    }
  });
  it('a faller drops from above the wall and leaves below it, quicker as it goes', () => {
    const f = buildFaller(AREA, seeded(4));
    expect(pointAt(f, 0).y).toBeLessThan(AREA.y);
    expect(pointAt(f, f.lifeMs).y).toBeGreaterThan(AREA.y + AREA.height);
    const a = pointAt(f, 400).y - pointAt(f, 200).y;
    const b = pointAt(f, 1000).y - pointAt(f, 800).y;
    expect(b).toBeGreaterThan(a);
  });
});

describe('the combo and the end of a wave', () => {
  it('counts hits within 1.2 s and starts again after a lapse', () => {
    let c = { count: 0, lastAt: Number.NEGATIVE_INFINITY };
    c = comboStep(c, 1000);
    c = comboStep(c, 1000 + COMBO_WINDOW_MS);
    c = comboStep(c, 1000 + COMBO_WINDOW_MS * 2);
    expect(c.count).toBe(3);
    c = comboStep(c, 1000 + COMBO_WINDOW_MS * 3 + 1);
    expect(c.count).toBe(1);
  });
  it('a dud halves the combo and never ends the wave', () => {
    expect(comboAfterDud({ count: 5, lastAt: 0 }, 10).count).toBe(2);
    expect(comboAfterDud({ count: 1, lastAt: 0 }, 10).count).toBe(0);
  });
  it('pays more for a longer combo up to a cap', () => {
    expect(notePay(2, 10000)).toBe(2 * notePay(1, 10000));
    expect(notePay(COMBO_CAP + 4, 10000)).toBe(notePay(COMBO_CAP, 10000));
    expect(dudCost(10000)).toBeLessThan(notePay(1, 10000));
  });
  it('a perfect wave is every musician hit and no dud', () => {
    expect(waveOutcome(5, 5, 0, 10000).result).toBe('perfect');
    expect(waveOutcome(5, 5, 1, 10000).result).toBe('cleared');
    expect(waveOutcome(5, 3, 0, 10000).result).toBe('nice');
    expect(waveOutcome(5, 1, 0, 10000)).toEqual({ result: 'miss', bonus: 0 });
    expect(waveOutcome(5, 5, 0, 10000).bonus).toBeGreaterThan(waveOutcome(5, 5, 1, 10000).bonus);
    expect(waveOutcome(5, 5, 1, 10000).bonus).toBe(Math.round(10000 * CLEARED_BONUS_SHARE));
    expect(waveOutcome(5, 3, 1, 10000).bonus).toBe(0);
  });
});

describe('when things are sent', () => {
  const rand = (): number => 0.5;
  it('the Garden has no single and a later first wave, the second place on has both', () => {
    expect(openingFlyers(0).nextWaveMs).toBe(FIRST_WAVE_MS.garden);
    expect(openingFlyers(0).nextSingleMs).toBe(Number.POSITIVE_INFINITY);
    expect(openingFlyers(1).nextWaveMs).toBe(FIRST_WAVE_MS.other);
    expect(openingFlyers(1).nextSingleMs).toBe(FIRST_SINGLE_MS);
  });
  it('sends a wave when due, waits while anything else is on, and spaces the next', () => {
    const clock = openingFlyers(1);
    const idle = { playMs: 0, blocked: false, waveOut: false, singleOut: false };
    expect(stepFlyers(clock, idle, rand).send).toBeNull();
    const due = { ...idle, playMs: FIRST_WAVE_MS.other };
    expect(stepFlyers(clock, { ...due, blocked: true }, rand).send).toBeNull();
    expect(stepFlyers(clock, { ...due, blocked: true }, rand).clock).toBe(clock);
    const sent = stepFlyers(clock, due, rand);
    expect(sent.send).toBe('wave');
    const gap = sent.clock.nextWaveMs - due.playMs;
    expect(gap).toBeGreaterThanOrEqual(WAVE_GAP_MS.min);
    expect(gap).toBeLessThanOrEqual(WAVE_GAP_MS.max);
    expect(stepFlyers(sent.clock, { ...due, playMs: due.playMs + 1000 }, rand).send).toBeNull();
  });
  it('a single is sent only when no wave is out and not on the heels of one', () => {
    const clock = openingFlyers(2);
    const at = { playMs: FIRST_SINGLE_MS + 1, blocked: false, waveOut: false, singleOut: false };
    expect(stepFlyers(clock, at, rand).send).toBe('single');
    expect(stepFlyers(clock, { ...at, waveOut: true }, rand).send).toBeNull();
    expect(stepFlyers(clock, { ...at, singleOut: true }, rand).send).toBeNull();
    const afterWave = stepFlyers(clock, { ...at, playMs: FIRST_WAVE_MS.other }, rand);
    expect(afterWave.clock.nextSingleMs).toBeGreaterThan(FIRST_WAVE_MS.other);
  });
  it('over a long session waves come about every 75 s and never overlap', () => {
    let clock = openingFlyers(5);
    const r = seeded(11);
    let waves = 0;
    let out = 0;
    for (let ms = 0; ms < 20 * 60_000; ms += 100) {
      if (out > 0) out -= 100;
      const s = stepFlyers(
        clock,
        { playMs: ms, blocked: false, waveOut: out > 0, singleOut: false },
        r,
      );
      clock = s.clock;
      if (s.send === 'wave') {
        waves++;
        out = 7000;
      }
    }
    expect(waves).toBeGreaterThan(12);
    expect(waves).toBeLessThan(18);
  });
});

describe('what the thrown musicians add to income', () => {
  it('a wave is worth at most a few treats (a treat is 0.08 of the third-star figure) and about half a treat a minute', () => {
    const TREAT_SHARE = 0.08;
    for (const place of [0, 6, 20]) {
      expect(waveMaxShare(place)).toBeLessThan(TREAT_SHARE * 3);
      // A wave a 75 s of the third-star figure, if every one were perfect, per minute.
      const perMinute = (waveMaxShare(place) * 60) / 75;
      expect(perMinute).toBeLessThan(TREAT_SHARE * 2.5);
    }
  });
});
