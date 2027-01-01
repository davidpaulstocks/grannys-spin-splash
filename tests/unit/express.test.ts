import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import {
  ExpressHits,
  expressBoss,
  expressFor,
  resetExpress,
} from '../../src/scenes/carnival/gardenlen/express';
import {
  EXPRESS_BOSS,
  EXPRESS_MARKS,
  EXPRESS_PACE,
} from '../../src/scenes/carnival/gardenlen/express.data';
import { quickPace, resetGardenLen } from '../../src/scenes/carnival/gardenlen/gardenLen';
import { marksFor } from '../../src/scenes/carnival/gardenlen/lockMarks';
import { pipsAhead } from '../../src/scenes/carnival/goalbar/worldPipsRules';

afterEach(() => resetGardenLen());

describe('the 40-second Garden', () => {
  it('is the Garden of a player who has freed nobody', () => {
    expect(expressFor('garden', { showStars: {} }, true)).toBe(true);
    expect(expressFor('garden', { showStars: { garden: 3 } }, true)).toBe(false);
    expect(expressFor('sea', { showStars: {} }, true)).toBe(false);
    expect(expressFor('garden', { showStars: {} }, false)).toBe(false);
  });
  it('sets the pace and the bar, and only there', () => {
    resetExpress(true);
    expect(quickPace('garden')).toBe(EXPRESS_PACE);
    expect(marksFor('garden')).toBe(EXPRESS_MARKS);
    expect(quickPace('sea')).toBeNull();
    resetExpress(false);
    expect(quickPace('garden')).not.toBe(EXPRESS_PACE);
  });
  it('fills the bar for a player who does nothing before 23 s', () => {
    const m = EXPRESS_MARKS;
    const full = m.mercyFromMs / 1000 + (m.thresholds[2] ?? 0) / m.mercyPerS;
    expect(full).toBeLessThan(23);
  });
  it('fells him in three throws, a throw counting once', () => {
    resetExpress(true);
    expect(expressBoss('sea')).toBeNull();
    const h = expressBoss('garden') as ExpressHits;
    let hp = 90;
    for (const at of [0, 100, 1000, 1100, 2000]) hp -= h.take(at, 90);
    expect(EXPRESS_BOSS.hits).toBe(3);
    expect(hp).toBeLessThanOrEqual(0);
    expect(new ExpressHits().take(0, 90)).toBeCloseTo(30);
  });
});

it('the ladder shows three worlds ahead, fewer at the end', () => {
  expect([1, 22, 24, 25].map((n) => pipsAhead(n, 25))).toEqual([3, 3, 1, 0]);
});
