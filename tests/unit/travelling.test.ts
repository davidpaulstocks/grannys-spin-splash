import { describe, expect, it } from 'vitest';

import { ALL_SCORES, resolveScore, SCORES, TRAVELLING_SCORE } from '../../src/audio/scores';
import { GRANNY_THEME } from '../../src/audio/scores/theme';

describe("Granny's travelling theme", () => {
  it('is not any place, and resolves by its own id', () => {
    expect(SCORES.map((s) => s.id)).not.toContain('travelling');
    expect(ALL_SCORES).toContain(TRAVELLING_SCORE);
    expect(resolveScore('travelling')).toBe(TRAVELLING_SCORE);
  });

  it('is a gentle G major at about 90 BPM on the Garden chords, with six to eight seats', () => {
    const garden = resolveScore('garden');
    expect(TRAVELLING_SCORE.tonic).toBe('G');
    expect(TRAVELLING_SCORE.mode).toBe('major');
    expect(TRAVELLING_SCORE.bpm).toBe(90);
    expect(TRAVELLING_SCORE.chords).toEqual(garden.chords);
    expect(TRAVELLING_SCORE.seats.length).toBeGreaterThanOrEqual(6);
    expect(TRAVELLING_SCORE.seats.length).toBeLessThanOrEqual(8);
    expect([...TRAVELLING_SCORE.lineup].sort()).toEqual(
      TRAVELLING_SCORE.seats.map((s) => s.id).sort(),
    );
  });

  it('plays all at once: nothing is held back until the band is full', () => {
    expect(TRAVELLING_SCORE.suspendUntilFull).toBeUndefined();
    expect(TRAVELLING_SCORE.fx?.fullness).toBeUndefined();
    expect(TRAVELLING_SCORE.room).toBeDefined();
    expect(TRAVELLING_SCORE.palette).toBeDefined();
  });

  it("carries Granny's theme whole on its lead and nothing else carries another tune", () => {
    const lead = TRAVELLING_SCORE.seats.find((s) => s.id === TRAVELLING_SCORE.lineup[0]);
    expect(lead?.bars).toEqual(GRANNY_THEME);
    const sings = TRAVELLING_SCORE.seats.filter((seat) =>
      seat.bars.some((bar) => /(^|\s)[1-7]/.test(bar)),
    );
    // The lead, and the shadow flute playing the outline of the same tune.
    expect(sings.map((seat) => seat.id)).toEqual(['tune', 'shadow']);
  });
});
