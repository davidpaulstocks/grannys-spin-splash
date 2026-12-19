import { describe, expect, it } from 'vitest';

import {
  CHAIN_WINDOW_MS,
  fizzled,
  link,
  linkPay,
  newChain,
  wordFor,
} from '../../src/scenes/show/juice/chainRules';
import {
  FINGER_LINGER_MS,
  HOLD_FLOOR,
  JET_IDLE,
  JET_SURGE,
  SURGE_MS,
  fingerGated,
  fireButtonShown,
  stickShown,
  jetStrength,
  newPressure,
  press,
  stepPressure,
} from '../../src/scenes/show/pressure/pressureRules';

describe('pressure', () => {
  it('idle water is never weaker than before', () => {
    expect(jetStrength(newPressure())).toBe(JET_IDLE);
  });

  it('mashing reaches a MAX surge, once, and the surge runs out', () => {
    const s = newPressure();
    let started = 0;
    for (let i = 0; i < 12; i++) if (press(s)) started += 1;
    expect(started).toBe(1);
    expect(jetStrength(s)).toBe(JET_SURGE);
    stepPressure(s, SURGE_MS + 1, false);
    expect(s.surgeMs).toBe(0);
    expect(jetStrength(s)).toBeLessThan(JET_SURGE);
  });

  it('drains to zero when let go, but not below the floor when held', () => {
    const s = newPressure();
    press(s);
    press(s);
    stepPressure(s, 20000, true);
    expect(s.level).toBeCloseTo(HOLD_FLOOR);
    stepPressure(s, 20000, false);
    expect(s.level).toBe(0);
  });
});

describe('hit chain', () => {
  it('links only on a different instrument within the window', () => {
    const c = newChain();
    expect(link(c, 0, 1)).toBe(true);
    expect(link(c, 100, 1)).toBe(false);
    expect(link(c, 200, 2)).toBe(true);
    expect(c.count).toBe(2);
    expect(link(c, 200 + CHAIN_WINDOW_MS + 50, 3)).toBe(true);
    expect(c.count).toBe(1);
  });

  it('earns words at 3, 5 and 8, pays from the third link and fizzles softly', () => {
    expect(wordFor(3)).toBe('NICE!');
    expect(wordFor(4)).toBeNull();
    expect(wordFor(8)).toBe('SPLASH!');
    expect(linkPay(2, 1000)).toBe(0);
    expect(linkPay(4, 1000)).toBe(0);
    expect(linkPay(5, 1000)).toBeGreaterThan(0);
    expect(wordFor(12)).toBe('SPLASH-TASTIC!');
    expect(linkPay(20, 1000)).toBe(linkPay(8, 1000));
    const c = newChain();
    [1, 2, 3].forEach((id, i) => link(c, i * 100, id));
    expect(fizzled(c, 200 + CHAIN_WINDOW_MS + 1)).toBe(true);
    expect(c.count).toBe(0);
  });
});

describe('chain economy', () => {
  it('the most a show can pay in chains stays well under a third-star figure', async () => {
    const { CHAIN_PAY_MAX_LINKS, linkPay } = await import('../../src/scenes/show/juice/chainRules');
    expect(CHAIN_PAY_MAX_LINKS * linkPay(8, 1000)).toBeLessThan(400);
  });
});

describe('the first places have one control', () => {
  it('builds the button and the stick from the third place', () => {
    expect(fireButtonShown(0)).toBe(false);
    expect(fireButtonShown(1)).toBe(false);
    expect(fireButtonShown(2)).toBe(true);
    expect(stickShown(1)).toBe(false);
    expect(stickShown(2)).toBe(true);
  });

  it("holds a finger's water back only once it has lifted and lingered", () => {
    expect(fingerGated(true, true, true, 5000, 0)).toBe(false);
    expect(fingerGated(true, true, false, 1000, 1000 + FINGER_LINGER_MS)).toBe(false);
    expect(fingerGated(true, true, false, 9000, 1000 + FINGER_LINGER_MS)).toBe(true);
    expect(fingerGated(false, true, false, 9000, 0)).toBe(false);
    expect(fingerGated(true, false, false, 9000, 0)).toBe(false);
  });
});
