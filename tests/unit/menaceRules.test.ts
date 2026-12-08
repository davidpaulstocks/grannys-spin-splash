import { describe, expect, it } from 'vitest';

import {
  MENACE_TAKE_SHARE,
  MenaceLedger,
  isHarmed,
  menacePulse,
  takePerTick,
} from '../../src/scenes/show/menace/menaceRules';
import { stealPerTick } from '../../src/entities/visitor/theft';

describe('what a menace takes', () => {
  it('is sized like a thief, scaled by kind', () => {
    expect(takePerTick('small', 10_000)).toBe(stealPerTick(10_000));
    expect(takePerTick('blocker', 10_000)).toBe(stealPerTick(10_000));
    expect(takePerTick('boss', 10_000)).toBeGreaterThan(takePerTick('small', 10_000));
    expect(takePerTick('thief', 10_000)).toBe(0);
    expect(MENACE_TAKE_SHARE.boss).toBeGreaterThan(1);
  });
});

describe('the ledger', () => {
  it('returns what a creature took when it is soaked away', () => {
    const ledger = new MenaceLedger();
    const a = {};
    ledger.add(a, 30);
    ledger.add(a, 20);
    expect(ledger.held(a)).toBe(50);
    expect(ledger.release(a)).toBe(50);
    expect(ledger.held(a)).toBe(0);
    expect(ledger.lost).toBe(0);
  });

  it('loses what a creature still holds when the show ends, and nothing else', () => {
    const ledger = new MenaceLedger();
    const [a, b] = [{}, {}];
    ledger.add(a, 40);
    ledger.add(b, 10);
    ledger.add(b, 0);
    expect(ledger.total()).toBe(50);
    expect(ledger.lose(a)).toBe(40);
    expect(ledger.loseAll()).toBe(10);
    expect(ledger.lost).toBe(50);
    expect(ledger.total()).toBe(0);
  });

  it('gives back the whole haul on a release of all', () => {
    const ledger = new MenaceLedger();
    ledger.add({}, 7);
    ledger.add({}, 5);
    expect(ledger.releaseAll()).toBe(12);
    expect(ledger.lost).toBe(0);
  });

  it('ignores a negative take', () => {
    const ledger = new MenaceLedger();
    const a = {};
    ledger.add(a, -5);
    expect(ledger.held(a)).toBe(0);
  });
});

describe('which instruments are hurt', () => {
  it('counts silenced, dried and wind-scorched ones', () => {
    expect(isHarmed({ silenced: true, dried: false, decayScale: 1 })).toBe(true);
    expect(isHarmed({ silenced: false, dried: true, decayScale: 1 })).toBe(true);
    expect(isHarmed({ silenced: false, dried: false, decayScale: 1.6 })).toBe(true);
    expect(isHarmed({ silenced: false, dried: false, decayScale: 1 })).toBe(false);
  });

  it('pulses between 0 and 1', () => {
    for (let t = 0; t < 2000; t += 50) {
      expect(menacePulse(t)).toBeGreaterThanOrEqual(0);
      expect(menacePulse(t)).toBeLessThanOrEqual(1);
    }
  });
});
