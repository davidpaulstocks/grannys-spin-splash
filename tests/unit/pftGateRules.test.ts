import { describe, expect, it } from 'vitest';

import {
  CASUAL,
  findGaps,
  holds,
  paused,
  rng,
  wantsThrow,
  type GateReport,
  type GateTick,
} from '../../src/dev/pftGateRules';

const tick = (t: number, over: Partial<GateTick> = {}): GateTick => ({
  t,
  place: 'garden',
  wave: 1,
  targets: 3,
  boss: false,
  coldOpen: false,
  mode: 'play',
  launcher: 'shark_soaker',
  hearts: 3,
  locks: 0,
  loading: false,
  ...over,
});

describe('the gate player', () => {
  it('pauses 2.5 s in every 22.5 s, from 20 s', () => {
    expect(paused(CASUAL, 19999)).toBe(false);
    expect(paused(CASUAL, 20000)).toBe(true);
    expect(paused(CASUAL, 22499)).toBe(true);
    expect(paused(CASUAL, 22500)).toBe(false);
  });
  it('throws every 1.2 s and never in a pause', () => {
    expect(wantsThrow(CASUAL, 1200, 0)).toBe(true);
    expect(wantsThrow(CASUAL, 1100, 0)).toBe(false);
    expect(wantsThrow(CASUAL, 21000, 0)).toBe(false);
  });
  it('is repeatable from a seed', () => {
    const a = rng(7);
    const b = rng(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('gaps and holds', () => {
  it('counts only empty live play, not the cold open, the boss, the load or a card', () => {
    const ticks = [
      tick(0, { targets: 0, coldOpen: true }),
      tick(0.1, { targets: 0 }),
      tick(0.2, { targets: 0 }),
      tick(0.3),
      tick(0.4, { targets: 0, boss: true }),
      tick(0.5, { targets: 0, loading: true }),
      tick(0.6, { targets: 0, mode: 'results' }),
    ];
    expect(findGaps(ticks, 100)).toEqual([{ fromS: 0.1, ms: 200, place: 'garden', wave: 1 }]);
  });

  const ok: GateReport = {
    bossStartS: [{ place: 'garden', s: 35 }],
    bossLengthS: [{ place: 'garden', s: 20 }],
    longestGapMs: 900,
    launchersAtS: ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ s: i * 30, id })),
    knockOutInWorld1: false,
    errors: [],
  };
  it('passes a good report and fails each broken hold', () => {
    expect(holds(ok).every((h) => h.pass)).toBe(true);
    expect(holds({ ...ok, bossStartS: [{ place: 'garden', s: 50 }] })[0]?.pass).toBe(false);
    expect(holds({ ...ok, bossLengthS: [] })[1]?.pass).toBe(false);
    expect(holds({ ...ok, longestGapMs: 2000 })[2]?.pass).toBe(false);
    expect(holds({ ...ok, launchersAtS: [] })[3]?.pass).toBe(false);
    expect(holds({ ...ok, knockOutInWorld1: true })[4]?.pass).toBe(false);
    expect(holds({ ...ok, errors: ['x'] })[5]?.pass).toBe(false);
  });
});
