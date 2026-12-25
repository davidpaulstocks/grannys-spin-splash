import { afterEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import {
  dealRush,
  marksCrossed,
  mayThrow,
  nextGapMs,
  resolveRushArm,
  rushTier,
  type RushView,
} from '../../src/scenes/carnival/rush/rushRules';
import { resetRushArm, rushArm } from '../../src/scenes/carnival/rush/rushArm';
import { resetRushFunnel, rushAlive, rushHit } from '../../src/scenes/carnival/rush/rushFunnel';
import { RUSH_ON } from '../../src/scenes/carnival/rush/rush.data';

const OPEN: RushView = {
  world: 1,
  wave: 2,
  inWaves: true,
  running: true,
  runMs: 5000,
  bossNear: false,
  stageHeld: false,
  held: false,
  playing: true,
  hearts: 3,
  hitsInWorld: 0,
  inAir: 0,
};

function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('the schedule by world', () => {
  it('is gentle in the Garden, quicker in the Kitchen, pairs from world three', () => {
    const g = rushTier(1);
    expect([g.gapMinS, g.gapMaxS, g.flightS, g.count]).toEqual([7, 9, 2.6, 1]);
    expect(g.canKnockOut).toBe(false);
    const k = rushTier(2);
    expect([k.gapMinS, k.gapMaxS, k.flightS, k.count]).toEqual([5, 7, 2.2, 1]);
    expect(k.canKnockOut).toBe(true);
    expect(rushTier(3).count).toBe(2);
    expect(rushTier(25)).toEqual(rushTier(3));
  });

  it('draws a gap inside the tier, doubled under gentle mode', () => {
    const rng = seeded(7);
    for (let i = 0; i < 200; i++) {
      const ms = nextGapMs(rushTier(1), false, rng);
      expect(ms).toBeGreaterThanOrEqual(7000);
      expect(ms).toBeLessThanOrEqual(9000);
    }
    expect(nextGapMs(rushTier(2), true, () => 0)).toBe(10000);
  });
});

describe('when a bomb may come', () => {
  it('comes in the Garden from wave two only', () => {
    expect(mayThrow({ ...OPEN, wave: 1 })).toBe(false);
    expect(mayThrow(OPEN)).toBe(true);
    expect(mayThrow({ ...OPEN, world: 2, wave: 1 })).toBe(true);
  });

  it('never comes in a barred phase', () => {
    for (const bar of [
      { bossNear: true },
      { stageHeld: true },
      { held: true },
      { playing: false },
      { inWaves: false },
      { running: false },
      { runMs: 1000 },
      { inAir: 1 },
    ])
      expect(mayThrow({ ...OPEN, ...bar })).toBe(false);
  });

  it('takes at most two hearts in the Garden and never the last one', () => {
    expect(mayThrow({ ...OPEN, hitsInWorld: 2 })).toBe(false);
    expect(mayThrow({ ...OPEN, hitsInWorld: 1, hearts: 1 })).toBe(false);
    expect(mayThrow({ ...OPEN, world: 2, hitsInWorld: 5, hearts: 1 })).toBe(true);
  });
});

describe('the dealer', () => {
  afterEach(() => resetRushArm());

  it('deals half the sessions in over 10,000 seeded sessions', () => {
    let on = 0;
    for (let i = 0; i < 10_000; i++) if (dealRush(seeded(1 + i * 2654435761)) === 'on') on++;
    expect(on / 10_000).toBeGreaterThan(0.47);
    expect(on / 10_000).toBeLessThan(0.53);
  });

  it('is fixed within a session', () => {
    const spy = vi.spyOn(Math, 'random');
    spy.mockReturnValueOnce(0.1).mockReturnValue(0.9);
    const first = rushArm();
    expect(rushArm()).toBe(first);
    expect(rushArm()).toBe(first);
    spy.mockRestore();
  });

  it('obeys the kill switch and a forced arm', () => {
    expect(resolveRushArm(false, 'on', () => 'on')).toBe('off');
    expect(resolveRushArm(true, 'off', () => 'on')).toBe('off');
    expect(resolveRushArm(true, 'on', () => 'off')).toBe('on');
    expect(resolveRushArm(true, undefined, () => 'on')).toBe('on');
    expect(RUSH_ON).toBe(true);
  });
});

describe('the funnel', () => {
  it('sends five names at most, each once, tagged by the session arm', () => {
    resetRushFunnel();
    measure.mockClear();
    for (let n = 0; n < 3; n++) {
      for (const arm of ['on', 'off'] as const) for (const s of [60, 180]) rushAlive(arm, s);
      rushHit();
    }
    const names = (measure.mock.calls as string[][]).map((c) => c.join('/'));
    expect(names).toEqual([
      'rush-on/alive-60/start',
      'rush-on/alive-180/start',
      'rush-off/alive-60/start',
      'rush-off/alive-180/start',
      'rush/hit/start',
    ]);
  });

  it('names the marks a frame crossed', () => {
    expect(marksCrossed([60, 180], 59_000, 61_000)).toEqual([60]);
    expect(marksCrossed([60, 180], 61_000, 62_000)).toEqual([]);
    expect(marksCrossed([60, 180], 0, 200_000)).toEqual([60, 180]);
  });
});
