import { describe, expect, it, vi } from 'vitest';

import { VISIT_PAY } from '../../src/entities/visitor/visitorTuning.data';
import { CAPS, COMET, LOW_POWER_SHARE, SHATTER } from '../../src/scenes/show/climax/climax.data';
import {
  PADLOCK_TIMELINE,
  beatAt,
  climaxTimeline,
  cometPoint,
  fragmentFlights,
  lockBreakMs,
  padlockBonus,
  particleCount,
  rainSchedule,
  seeded,
  shardFlights,
} from '../../src/scenes/show/climax/climaxRules';
import { visitorScale } from '../../src/scenes/show/showRules';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

describe('the padlock bonus', () => {
  it("is a treat visitor's pay", () => {
    expect(padlockBonus(12, 3)).toBe(Math.round(VISIT_PAY.treatFraction * visitorScale(12, 3)));
    expect(padlockBonus(1, 1)).toBeGreaterThanOrEqual(VISIT_PAY.minCoins);
  });
});

describe('the comet', () => {
  it('starts at the star, ends at the padlock and bows up between', () => {
    const a = { x: 100, y: 100 };
    const b = { x: 500, y: 300 };
    expect(cometPoint(a, b, 0)).toEqual(a);
    expect(cometPoint(a, b, 1)).toEqual(b);
    expect(cometPoint(a, b, 0.5).y).toBeLessThan(200);
  });
});

describe('shards', () => {
  it('fan out all the way round, deterministically', () => {
    const flights = shardFlights(16, 400);
    expect(flights).toHaveLength(16);
    expect(shardFlights(16, 400)).toEqual(flights);
    const spread =
      Math.max(...flights.map((f) => f.angle)) - Math.min(...flights.map((f) => f.angle));
    expect(spread).toBeGreaterThan(Math.PI * 1.6);
    for (const f of flights) expect(f.speed).toBeGreaterThan(0);
  });
  it('uses a third as many on a phone', () => {
    expect(particleCount(30, true)).toBe(Math.round(30 * LOW_POWER_SHARE));
    expect(particleCount(30, false)).toBe(30);
    expect(particleCount(1, true)).toBe(1);
  });
});

describe('the coin rain', () => {
  const rain = rainSchedule(0, 2500, 34);
  it('has the right number of coins, in time order, inside the window', () => {
    expect(rain).toHaveLength(85);
    rain.forEach((d, i) => {
      expect(d.at).toBeGreaterThanOrEqual(0);
      expect(d.at).toBeLessThan(2500);
      expect(d.xShare).toBeGreaterThanOrEqual(0);
      expect(d.xShare).toBeLessThanOrEqual(1);
      if (i > 0) expect(d.at).toBeGreaterThanOrEqual(rain[i - 1]?.at ?? 0);
    });
  });
  it('is the same each time and empty for no time', () => {
    expect(rainSchedule(0, 2500, 34)).toEqual(rain);
    expect(rainSchedule(100, 100, 34)).toHaveLength(0);
  });
  it('keeps seeded numbers in range', () => {
    const r = seeded(1);
    for (let i = 0; i < 50; i++) expect(r()).toBeLessThan(1);
  });
});

describe("the cage's pieces", () => {
  const pieces = fragmentFlights(SHATTER.cols, SHATTER.rows);
  it('are one per grid cell and fill the fragment cap with both layers', () => {
    expect(pieces).toHaveLength(SHATTER.cols * SHATTER.rows);
    expect(pieces.length * 2).toBe(CAPS.fragments);
  });
  it('fly away from the middle', () => {
    for (const p of pieces) {
      if (p.col === 0) expect(p.vx).toBeLessThan(0);
      if (p.col === SHATTER.cols - 1) expect(p.vx).toBeGreaterThan(0);
    }
  });
});

describe('the timeline', () => {
  const frenzyMs = 4000;
  it('runs flash, comet, padlock, shatter, leap, money, bow for a caged leader', () => {
    const tl = climaxTimeline({ caged: true, finale: false, frenzyMs });
    expect(tl.map((b) => b.beat)).toEqual([
      'star',
      'comet',
      'padlock',
      'shatter',
      'leap',
      'money',
      'bow',
    ]);
    tl.forEach((b, i) => {
      if (i > 0) expect(b.at).toBeGreaterThanOrEqual(tl[i - 1]?.at ?? 0);
    });
  });
  it("puts the padlock at the comet's landing and the shatter after the lock has broken", () => {
    const tl = climaxTimeline({ caged: true, finale: false, frenzyMs });
    const at = (name: string): number => tl.find((b) => b.beat === name)?.at ?? -1;
    expect(at('padlock') - at('comet')).toBe(COMET.bigFlightMs);
    expect(at('shatter') - at('padlock')).toBeGreaterThanOrEqual(lockBreakMs(true));
  });
  it("is over the leader's leap before the Frenzy ends, with the leader dancing for the rest", () => {
    const tl = climaxTimeline({ caged: true, finale: false, frenzyMs });
    expect(tl.find((b) => b.beat === 'leap')?.at).toBeLessThan(frenzyMs - 1500);
  });
  it('skips the cage for a freed place and the leader for the Grand Finale', () => {
    expect(climaxTimeline({ caged: false, finale: false, frenzyMs }).map((b) => b.beat)).toEqual([
      'star',
      'leap',
      'money',
      'bow',
    ]);
    expect(climaxTimeline({ caged: false, finale: true, frenzyMs }).map((b) => b.beat)).toEqual([
      'star',
      'money',
      'bow',
    ]);
  });
  it('says which beat is playing', () => {
    const tl = climaxTimeline({ caged: true, finale: false, frenzyMs });
    expect(beatAt(tl, 0)).toBe('star');
    expect(beatAt(tl, 3999)).toBe('money');
    expect(beatAt(tl, 4000)).toBe('bow');
  });
  it('fits a padlock moment inside the wave between acts', () => {
    const last = PADLOCK_TIMELINE[PADLOCK_TIMELINE.length - 1];
    expect((last?.at ?? 0) + lockBreakMs(false)).toBeLessThan(1500);
  });
});
