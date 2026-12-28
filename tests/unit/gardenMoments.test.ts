import { describe, expect, it } from 'vitest';
import {
  CalloutLadder,
  RainbowMeter,
  chestGold,
  countTo,
  hopAt,
  letterPop,
  momentsFor,
  passMs,
  sweepK,
} from '../../src/scenes/carnival/moments/momentRules';
import { CALLOUTS, RAINBOW_SPLASH } from '../../src/scenes/carnival/moments/moments.data';

describe('garden moments: where they play', () => {
  it('plays in the Garden only, and the switch puts them away', () => {
    expect(momentsFor('garden', null)).toBe(true);
    expect(momentsFor('kitchen', null)).toBe(false);
    expect(momentsFor('garden', null, false)).toBe(false);
  });
  it('the test link wins either way', () => {
    expect(momentsFor('garden', '0')).toBe(false);
    expect(momentsFor('kitchen', '1', false)).toBe(true);
  });
});

describe('garden moments: callouts', () => {
  it('shouts each mark once as the chain climbs', () => {
    const l = new CalloutLadder();
    const got: string[] = [];
    for (let c = 1; c <= 60; c++) {
      const w = l.reach(c);
      if (w) got.push(w.word);
    }
    expect(got).toEqual(CALLOUTS.map((c) => c.word));
  });
  it('shouts only the biggest when a blast jumps several marks', () => {
    expect(new CalloutLadder().reach(22)?.word).toBe('SUPER!');
  });
  it('arms a mark again only once the chain has fallen to under half of it', () => {
    const l = new CalloutLadder();
    l.reach(10);
    expect(l.reach(6)).toBeNull();
    expect(l.reach(10)).toBeNull();
    l.reach(4);
    expect(l.reach(10)?.word).toBe('WOW!');
  });
  it('grows with the chain', () => {
    const sizes = CALLOUTS.map((c) => c.size);
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes);
  });
});

describe('garden moments: the rainbow a chain earns', () => {
  it('comes at the first mark, then asks for more links and time', () => {
    const m = new RainbowMeter();
    expect(m.due(RAINBOW_SPLASH.firstAt - 1)).toBe(false);
    expect(m.due(RAINBOW_SPLASH.firstAt)).toBe(true);
    m.fired(15);
    expect(m.due(200)).toBe(false);
    m.step(RAINBOW_SPLASH.gapMs, 44);
    expect(m.due(44)).toBe(false);
    expect(m.due(45)).toBe(true);
  });
  it('counts again from a broken chain', () => {
    const m = new RainbowMeter();
    m.fired(40);
    m.step(RAINBOW_SPLASH.gapMs, 5);
    expect(m.due(34)).toBe(false);
    expect(m.due(35)).toBe(true);
  });
  it('sweeps left to right, passing things in order', () => {
    expect(sweepK(0)).toBe(0);
    expect(sweepK(RAINBOW_SPLASH.sweepMs)).toBeCloseTo(1);
    const at = [-90, -30, 0, 40, 95].map((x) => passMs(x, 0, 100));
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(passMs(0, 0, 100)).toBeCloseTo(RAINBOW_SPLASH.sweepMs / 2, 0);
  });
});

describe('garden moments: motion and gold', () => {
  it('a letter springs past full size and settles', () => {
    expect(letterPop(0)).toBe(0);
    expect(letterPop(10_000)).toBeCloseTo(1);
    expect(Math.max(...[80, 100, 120, 140].map(letterPop))).toBeGreaterThan(1.05);
  });
  it('the runner lands squashed and flies tall', () => {
    expect(hopAt(0, 2).squash).toBeLessThan(0.8);
    expect(hopAt(0.25, 2)).toEqual({ lift: 1, squash: 1 });
  });
  it('the prize is tidy, never tiny, and counts up to itself', () => {
    expect(chestGold(1, 1)).toBe(100);
    expect(chestGold(33, 8) % 10).toBe(0);
    expect(countTo(740, 1)).toBe(740);
    expect(countTo(740, 0)).toBe(0);
  });
});
