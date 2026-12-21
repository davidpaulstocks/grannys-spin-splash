import { describe, expect, it } from 'vitest';

import { simulateJourney } from '../../src/scenes/restore/restoreSim';
import { PROPOSED_SOAK_S } from '../../src/scenes/restore/restoreSim.data';
import { checkSpec } from '../../src/scenes/restore/restoreSimSpec';
import { SOAK_S } from '../../src/scenes/restore/restore.data';

const NAMES = ['quick', 'relaxed', 'slow', 'mashing'] as const;

const readAll = (table?: typeof PROPOSED_SOAK_S): string[] =>
  NAMES.flatMap((n) => checkSpec(simulateJourney(n, 4, table)));

/**
 * What the REAL constants miss today (docs/FINAL_STRATEGY.md 3.3), recorded so a change of constant
 * shows as a named diff. The lead empties this list by adopting `PROPOSED_SOAK_S` (and the two beat
 * counts below). Reset on purpose, never by accident.
 */
const MISSES_TODAY: string[] = [
  'quick padlock1 16.9',
  'quick padlock2 35.5',
  'quick padlock3 58.1',
  'quick kitchenPlayable 74.2',
  'quick kitchenDone 162.2',
  'quick beatsInFirst30 9',
  'relaxed padlock1 32.9',
  'relaxed padlock2 64.2',
  'relaxed padlock3 104.0',
  'relaxed kitchenPlayable 127.2',
  'relaxed kitchenDone 289.7',
  'mashing firstBack 2.4',
  'mashing padlock1 8.6',
  'mashing padlock3 35.4',
  'mashing kitchenPlayable 47.4',
  'mashing kitchenDone 95.0',
  'mashing beatsInFirst30 14',
];

/** What still misses with `PROPOSED_SOAK_S`: the count of beats begun in the first 30 s (the table's 7 and 10; the sim counts 8 and 11). */
const MISSES_WITH_PROPOSAL: string[] = ['quick beatsInFirst30 8', 'mashing beatsInFirst30 11'];

describe('the specification (FINAL_STRATEGY 3.3) against the real constants', () => {
  it('misses exactly what is recorded, no more and no less', () => {
    expect(readAll()).toEqual(MISSES_TODAY);
  });

  it('the constants are the ones the record was made at', () => {
    expect(SOAK_S).toEqual({ small: 3.5, medium: 5, large: 7 });
  });
});

describe('the specification against the proposed soak table', () => {
  it('holds in every window and floor except the two beat counts', () => {
    expect(readAll(PROPOSED_SOAK_S)).toEqual(MISSES_WITH_PROPOSAL);
  });

  it('keeps the quick player ahead of the relaxed, the relaxed ahead of the slow, the mashing player first', () => {
    const done = (n: (typeof NAMES)[number]): number =>
      simulateJourney(n, 4, PROPOSED_SOAK_S).places[1]?.doneS ?? 0;
    expect(done('mashing')).toBeLessThan(done('quick'));
    expect(done('quick')).toBeLessThan(done('relaxed'));
    expect(done('relaxed')).toBeLessThan(done('slow'));
  });
});

describe('what holds whatever the constants are', () => {
  for (const n of NAMES) {
    it(`${n}: walks four places, one thing at a time, never a finished thing with nothing next`, () => {
      const m = simulateJourney(n);
      expect(m.finished).toBe(true);
      expect(m.places).toHaveLength(4);
      expect(m.firstColourS).toBeLessThan(1);
      expect(m.closeBeats).toBe(0);
      expect(m.loopBreaks).toBe(0);
    });
  }

  it('every mark of a journey rises: a place is playable only after the last one is done', () => {
    const m = simulateJourney('relaxed');
    m.places.forEach((p, i) => {
      const [a, b, c] = p.padlockS;
      expect(p.firstBackS).toBeLessThan(a ?? 0);
      expect(a).toBeLessThan(b ?? 0);
      expect(b).toBeLessThan(c ?? 0);
      expect(c).toBeLessThan(p.leaderBackS);
      expect(p.leaderBackS).toBeLessThan(p.doneS);
      if (i > 0) expect(p.playableS).toBeGreaterThan(m.places[i - 1]?.doneS ?? 0);
    });
  });
});
