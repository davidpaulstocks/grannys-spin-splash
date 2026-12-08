import { describe, expect, it } from 'vitest';

import { resolveScore, SCORES } from '../../src/audio/scores';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { BAND_STYLE } from '../../src/scenes/listen/listenNotes.data';
import {
  barSeconds,
  LISTEN_STAGE_BARS,
  listenMoment,
  OPENING_SEATS,
  programmeSeconds,
} from '../../src/scenes/listen/listenProgramme';

describe('the listening page', () => {
  it('times a bar from the tempo', () => {
    expect(barSeconds(120)).toBe(2);
    expect(barSeconds(60)).toBe(4);
  });

  it('builds a band up: three, half, everyone, the push, Splash Frenzy, then silence', () => {
    const bpm = 120;
    const band = 18;
    const at = (bar: number): ReturnType<typeof listenMoment> =>
      listenMoment((bar + 0.5) * barSeconds(bpm), bpm, band);
    expect(at(0)).toMatchObject({ stage: 'opening', seats: OPENING_SEATS });
    expect(at(4)).toMatchObject({ stage: 'half', seats: 9 });
    expect(at(8)).toMatchObject({ stage: 'whole', seats: band });
    expect(at(12).stage).toBe('finale');
    expect(at(15).stage).toBe('leanIn');
    expect(at(16)).toMatchObject({ stage: 'frenzy', seats: band });
    expect(at(20)).toMatchObject({ stage: 'done', seats: 0 });
  });

  it('brings the finale in only for the last push and the frenzy', () => {
    const FINALE_FROM = 2 / 3;
    const bpm = 100;
    let bar = 0;
    for (const [stage, length] of LISTEN_STAGE_BARS) {
      const moment = listenMoment((bar + 0.1) * barSeconds(bpm), bpm, 12);
      const late = stage === 'finale' || stage === 'leanIn' || stage === 'frenzy';
      expect(moment.progress > FINALE_FROM, stage).toBe(late);
      bar += length;
    }
  });

  it('times a bar by its beats: a 3/4 bar is three beats, a 6/8 bar two', () => {
    expect(barSeconds(120)).toBeCloseTo(2);
    expect(barSeconds(120, 3)).toBeCloseTo(1.5);
    expect(barSeconds(60, 2)).toBeCloseTo(2);
    expect(listenMoment(5 * barSeconds(120, 3), 120, 6, 3).stage).toBe('half');
  });

  it('never seats more musicians than the band has', () => {
    expect(listenMoment(0, 100, 2).seats).toBe(2);
    expect(listenMoment(5 * barSeconds(100), 100, 2).seats).toBe(2);
  });

  it('keeps every audition under a minute and a half', () => {
    const LONGEST_SECONDS = 90;
    for (const score of SCORES)
      expect(programmeSeconds(score.bpm), score.id).toBeLessThan(LONGEST_SECONDS);
  });

  it('has a style line and a score of its own for every world', () => {
    for (const world of WORLD_DEFS) {
      expect(BAND_STYLE[world.id], world.id).toBeTruthy();
      expect(resolveScore(world.id).id).toBe(world.id);
    }
  });
});
