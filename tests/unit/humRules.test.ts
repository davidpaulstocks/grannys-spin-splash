import { describe, expect, it } from 'vitest';

import {
  HUM_FALL_PER_SECOND,
  HUM_FULL_BELOW,
  HUM_GONE_AT,
  HUM_RETURN_AFTER_SECONDS,
  HUM_START,
  humTarget,
  meanOf,
  stepHum,
  type HumState,
} from '../../src/audio/orchestra/humRules';
import { Conductor } from '../../src/audio/orchestra/Conductor';
import { humLineOf, HUM_FLOOR_MAX, HUM_FLOOR_MIN } from '../../src/audio/orchestra/HumDirector';
import { ALL_SCORES } from '../../src/audio/scores';
import { GRANNY_THEME } from '../../src/audio/scores/theme';

describe('the hum level', () => {
  it('is at its fullest while the band is quiet and gone by about a third', () => {
    expect(humTarget(0)).toBe(1);
    expect(humTarget(HUM_FULL_BELOW)).toBe(1);
    expect(humTarget(HUM_GONE_AT)).toBe(0);
    expect(humTarget(0.9)).toBe(0);
    const halfway = humTarget((HUM_FULL_BELOW + HUM_GONE_AT) / 2);
    expect(halfway).toBeGreaterThan(0.45);
    expect(halfway).toBeLessThan(0.55);
  });

  it('takes the mean charge of the whole band', () => {
    expect(meanOf([])).toBe(0);
    expect(meanOf([1, 0, 0, 0])).toBeCloseTo(0.25);
    expect(meanOf([1, 1])).toBe(1);
  });

  it('falls away as the band fills, in about a second', () => {
    let state: HumState = HUM_START;
    for (let i = 0; i < 70; i++) state = stepHum(state, 0.5, 1 / 60);
    expect(state.level).toBeCloseTo(0, 5);
    const quick = stepHum(HUM_START, 0.5, 0.1);
    expect(quick.level).toBeCloseTo(1 - HUM_FALL_PER_SECOND * 0.1);
  });

  it('stays gone while the band plays, and comes back only after the whole band has been quiet a while', () => {
    let state: HumState = { level: 0, quietSeconds: 0 };
    for (let i = 0; i < 600; i++) state = stepHum(state, 0.2, 1 / 60);
    expect(state.level).toBe(0);
    // Quiet, but not for long enough yet.
    for (let i = 0; i < 60; i++) state = stepHum(state, 0, 1 / 60);
    expect(state.level).toBe(0);
    // Quiet for long enough: it returns, slowly.
    for (let i = 0; i < 60 * (HUM_RETURN_AFTER_SECONDS + 0.5); i++)
      state = stepHum(state, 0, 1 / 60);
    expect(state.level).toBeGreaterThan(0);
    expect(state.level).toBeLessThan(0.6);
    for (let i = 0; i < 60 * 6; i++) state = stepHum(state, 0, 1 / 60);
    expect(state.level).toBe(1);
  });

  it('a blip of playing resets the wait for the return', () => {
    let state: HumState = { level: 0, quietSeconds: HUM_RETURN_AFTER_SECONDS };
    state = stepHum(state, 0.2, 1 / 60);
    expect(state.quietSeconds).toBe(0);
    expect(state.level).toBe(0);
  });
});

describe('the tune a show hums', () => {
  it('is found in every score: a pitched seat, on a floor the pale voice can sit at', () => {
    for (const score of ALL_SCORES) {
      const conductor = new Conductor(score, { play: () => undefined });
      const found = humLineOf(conductor);
      expect(found, score.id).not.toBeNull();
      expect(found?.floor, score.id).toBeGreaterThanOrEqual(HUM_FLOOR_MIN);
      expect(found?.floor, score.id).toBeLessThanOrEqual(HUM_FLOOR_MAX);
    }
  });

  it("is Granny's theme in the Garden, the Grand Finale and the travelling theme", () => {
    for (const id of ['garden', 'finale', 'travelling']) {
      const score = ALL_SCORES.find((s) => s.id === id);
      if (!score) throw new Error(id);
      const found = humLineOf(new Conductor(score, { play: () => undefined }));
      expect(found?.line.line.bars, id).toEqual(GRANNY_THEME);
    }
  });
});
