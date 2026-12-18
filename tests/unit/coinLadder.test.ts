import { describe, expect, it } from 'vitest';
import {
  COIN_LADDER_FLOOR,
  COIN_MIN_GAP_MS,
  COIN_RESTART_MS,
  CoinLadder,
  coinScale,
} from '../../src/audio/orchestra/coinLadder';
import { pitchClass, isInScale } from '../../src/audio/orchestra/theory';
import { ALL_SCORES } from '../../src/audio/scores';

describe('coin ladder', () => {
  it.each(ALL_SCORES.map((score) => [score.id, score] as const))(
    'climbs in the key of %s',
    (_id, score) => {
      const notes = coinScale(score.tonic, score.mode);
      const first = notes[0] ?? 0;
      expect(first % 12).toBe(pitchClass(score.tonic));
      expect(first).toBeGreaterThanOrEqual(COIN_LADDER_FLOOR);
      for (const note of notes)
        expect(isInScale(note, pitchClass(score.tonic), score.mode)).toBe(true);
      notes.forEach((note, i) => {
        if (i > 0) expect(note).toBeGreaterThan(notes[i - 1] ?? 0);
      });
    },
  );

  it('rises with each spaced coin and holds on the top', () => {
    const ladder = new CoinLadder([60, 62, 64]);
    const got = [0, 1, 2, 3].map((i) => ladder.next(i * COIN_MIN_GAP_MS));
    expect(got).toEqual([60, 62, 64, 64]);
  });

  it('restarts after a pause with no coins', () => {
    const ladder = new CoinLadder([60, 62, 64]);
    ladder.next(0);
    ladder.next(COIN_MIN_GAP_MS);
    expect(ladder.next(COIN_MIN_GAP_MS + COIN_RESTART_MS)).toBe(60);
  });

  it('never sounds twice inside the minimum gap', () => {
    const ladder = new CoinLadder([60, 62, 64]);
    let sounded = 0;
    let last = -Infinity;
    for (let t = 0; t < 5000; t += 10) {
      if (ladder.next(t) !== null) {
        expect(t - last).toBeGreaterThanOrEqual(COIN_MIN_GAP_MS);
        last = t;
        sounded++;
      }
    }
    expect(sounded).toBeLessThanOrEqual(5000 / COIN_MIN_GAP_MS + 1);
  });
});
