import { describe, expect, it } from 'vitest';

import type { Line, Score } from '../../src/audio/orchestra/score.types';
import { FINALE_SCORE, SCORES } from '../../src/audio/scores';

/** The most pitched parts one band may have note for note in common with any other single band. */
const MOST_SHARED_PARTS = 3;

function signature(lines: readonly Line[]): string {
  return lines.map((part) => `${part.instrument}:${part.bars.join('|')}`).join(' / ');
}

/** A band's written parts that carry pitch (a drum pattern such as four on the floor is nobody's property). */
function pitchedParts(score: Score): Set<string> {
  const parts = score.seats.filter((seat) => seat.bars.some((bar) => /[a-dorstfz1-7]/.test(bar)));
  return new Set(parts.map((seat) => `${seat.instrument}:${seat.bars.join('|')}`));
}

describe('every band is its own piece of music', () => {
  it('gives each band a Splash Frenzy no other band plays', () => {
    expect(new Set(SCORES.map((score) => signature(score.frenzy))).size).toBe(SCORES.length);
  });

  it('gives each band from the Pirate Ship on a finale of its own', () => {
    const later = SCORES.slice(SCORES.findIndex((score) => score.id === 'ship'));
    expect(new Set(later.map((score) => signature(score.finale))).size).toBe(later.length);
  });

  it('writes a different chord progression for every band', () => {
    const progressions = SCORES.map(
      (score) => `${score.tonic} ${score.mode}: ${score.chords.join(' ')}`,
    );
    expect(new Set(progressions).size).toBe(SCORES.length);
  });

  it('shares almost no pitched part, note for note, between any two bands', () => {
    for (const [index, first] of SCORES.entries()) {
      for (const second of SCORES.slice(index + 1)) {
        const mine = pitchedParts(first);
        const shared = [...pitchedParts(second)].filter((part) => mine.has(part));
        expect(shared.length, `${first.id} and ${second.id}`).toBeLessThanOrEqual(
          MOST_SHARED_PARTS,
        );
      }
    }
  });

  it('spreads the bands over many keys, modes and tempos', () => {
    const MODES_AT_LEAST = 7;
    const TONICS_AT_LEAST = 10;
    const TEMPO_SPREAD_AT_LEAST = 60;
    const tempos = SCORES.map((score) => score.bpm);
    expect(new Set(SCORES.map((score) => score.mode)).size).toBeGreaterThanOrEqual(MODES_AT_LEAST);
    expect(new Set(SCORES.map((score) => score.tonic)).size).toBeGreaterThanOrEqual(
      TONICS_AT_LEAST,
    );
    expect(Math.max(...tempos) - Math.min(...tempos)).toBeGreaterThanOrEqual(TEMPO_SPREAD_AT_LEAST);
  });

  // The Grand Finale is a named exception to "no two bands share a chord progression or a part": it is
  // deliberately the Garden's progression and Granny's theme, played by everyone (docs/BANDS.md, rule 7).
  it("lets the Grand Finale share the Garden's chords and tune on purpose, and nothing else", () => {
    const garden = SCORES.find((score) => score.id === 'garden');
    expect(FINALE_SCORE.chords).toEqual(garden?.chords);
    const progressions = [FINALE_SCORE, ...SCORES].map(
      (score) => `${score.tonic} ${score.mode}: ${score.chords.join(' ')}`,
    );
    const shared = progressions.filter((p, i) => progressions.indexOf(p) !== i);
    expect(shared).toEqual([progressions[0]]);
    for (const other of SCORES.filter((score) => score.id !== 'garden')) {
      const mine = pitchedParts(FINALE_SCORE);
      const common = [...pitchedParts(other)].filter((part) => mine.has(part));
      expect(common.length, `finale and ${other.id}`).toBeLessThanOrEqual(MOST_SHARED_PARTS + 5);
    }
  });
});
