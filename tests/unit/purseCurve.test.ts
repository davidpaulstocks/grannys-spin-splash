/** The purse's curve: play fills it and never to the price by itself, a win takes it just past, and what is over bends. */

import { afterEach, describe, expect, it } from 'vitest';

import { newCarnivalState, startNextRound } from '../../src/scenes/carnival/carnivalState';
import { rewardSeam } from '../../src/scenes/carnival/reward/rewardSeam';
import { setReward } from '../../src/scenes/carnival/reward/rewardSwitch';
import { LADDER } from '../../src/scenes/carnival/shop/launcherEconomy';
import { prizePrice } from '../../src/scenes/carnival/shop/prizePrice';
import { PURSE } from '../../src/scenes/carnival/shop/purse.curve.data';
import { playEarned, playRoom, winEarned } from '../../src/scenes/carnival/shop/purseCurve';
import { pursePay } from '../../src/scenes/carnival/shop/worldPurse';

describe('play', () => {
  it('always adds, ever more slowly, and never past its room', () => {
    let last = 0;
    let step = Infinity;
    for (let raw = 0.25; raw < 8; raw += 0.25) {
      const e = playEarned(raw, 0.2, false);
      expect(e).toBeGreaterThan(last);
      expect(e - last).toBeLessThan(step);
      [step, last] = [e - last, e];
    }
    expect(playEarned(1e6, 0.2, false)).toBeLessThanOrEqual(playRoom(0.2));
  });

  it('cannot make the blaster affordable for a bank that began a normal world', () => {
    for (let from = 0; from <= 0.5; from += 0.05)
      expect(from + playEarned(1e6, from, true)).toBeLessThanOrEqual(1);
  });

  it('leaves a player who was short, or is rich, something to earn', () => {
    expect(playRoom(0.9)).toBe(PURSE.roomMin);
    expect(playRoom(3)).toBe(PURSE.roomMinFull);
  });
});

describe('a win', () => {
  it('pays in full up to the price and bends above it', () => {
    expect(winEarned(0.1, 0.5, false)).toBeCloseTo(0.5);
    expect(winEarned(0.5, 1, false)).toBeLessThan(1);
    expect(winEarned(0.5, 50, false)).toBeLessThan(0.5 + PURSE.surplusMax);
    expect(winEarned(3, 0.75, false)).toBeLessThan(winEarned(1, 0.75, false));
  });

  it('helps a bank that is nearly there, and always the first', () => {
    expect(0.5 + winEarned(0.5, 0.45, false)).toBeCloseTo(PURSE.justOver);
    expect(0.5 + winEarned(0.5, 0.3, false)).toBeCloseTo(0.8);
    expect(winEarned(0, 0, true)).toBeCloseTo(PURSE.justOver);
  });
});

describe('every payment of play', () => {
  afterEach(() => {
    rewardSeam.worldPrize = null;
    setReward(null);
  });
  const id = LADDER[6] ?? '';

  it('pays at least a coin and adds up to the curve', () => {
    rewardSeam.worldPrize = () => id;
    const s = newCarnivalState();
    const price = prizePrice(id);
    for (let i = 0; i < 400; i++) {
      const got = pursePay(s, price / 200);
      expect(got).toBeGreaterThanOrEqual(1);
      s.gold += got;
    }
    expect(s.gold / price).toBeCloseTo(playEarned(2, 0, false), 2);
    startNextRound(s);
    expect(s.purseRaw).toBe(0);
  });

  it('a lost fight tried again does not start the world’s pay over', () => {
    rewardSeam.worldPrize = () => id;
    const s = newCarnivalState();
    pursePay(s, prizePrice(id));
    startNextRound(s, true);
    expect(s.purseRaw).toBeGreaterThan(0.9);
  });

  it('is left alone with the new win off, or no blaster to save for', () => {
    expect(pursePay(newCarnivalState(), 777)).toBe(777);
    rewardSeam.worldPrize = () => id;
    setReward(false);
    expect(pursePay(newCarnivalState(), 777)).toBe(777);
  });
});
