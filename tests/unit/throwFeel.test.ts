import { afterEach, describe, expect, it } from 'vitest';

import { GRIP, KICK } from '../../src/scenes/carnival/hitfeel/throw/throw.data';
import {
  dropShares,
  forceBombFeel,
  gripAt,
  kickAt,
  kickOf,
  leanMarks,
  leastBomb,
} from '../../src/scenes/carnival/hitfeel/throw/throwRules';
import { drawRadius } from '../../src/scenes/carnival/projlook/lookRules';

afterEach(() => forceBombFeel(null));

describe('the throw and the touch', () => {
  it('sinks the launcher on the very frame a finger goes down, and lets it up', () => {
    expect(gripAt(0)).toBe(GRIP.px);
    expect(gripAt(GRIP.ms)).toBe(0);
  });

  it('knocks it back 16 px, past its place and home', () => {
    const all = Array.from({ length: 60 }, (_, i) => kickAt(i * 4) * KICK.px);
    expect(Math.max(...all)).toBeGreaterThan(14);
    expect(Math.min(...all)).toBeLessThan(-3);
    expect(kickAt(KICK.restMs)).toBe(0);
    expect(kickOf(null)).toBeLessThan(kickOf(1));
  });

  it('never draws a bomb narrower than 22 css px', () => {
    for (const k of [0.54, 0.6, 1]) expect(leastBomb(8, k) * 2 * k).toBeGreaterThanOrEqual(21.99);
    expect(leastBomb(40, 1)).toBe(40);
  });

  it('draws a full pull half as big again as a plain bomb', () => {
    forceBombFeel(true);
    expect(drawRadius(1.7) / drawRadius(1)).toBeCloseTo(1.5, 1);
    forceBombFeel(false);
    expect(drawRadius(1.7) / drawRadius(1)).toBeLessThan(1.36);
  });

  it('shows its fewest marks only when asked', () => {
    expect(leanMarks('', true)).toBe(false);
    expect(leanMarks('?marks=lean', true)).toBe(true);
    expect(leanMarks('?marks=lean', false)).toBe(false);
  });

  it('sheds its drops in order inside its way', () => {
    const s = dropShares();
    expect([...s].sort((a, b) => a - b)).toEqual(s);
    expect(s[0]).toBeGreaterThan(0);
    expect(s[s.length - 1]).toBeLessThan(1);
  });
});
