import { describe, expect, it } from 'vitest';

import { GAG, PAYOFF } from '../../src/scenes/carnival/opening/opening.data';
import {
  cornerClock,
  gagAt,
  landSquash,
  payoffAt,
  payoffMs,
  payoffStarts,
} from '../../src/scenes/carnival/opening/openingRules';

describe('the villain from second 0: the gag', () => {
  it('has him on screen at frame 0 with the cage under his arm', () => {
    const g = gagAt(0);
    expect(g.villain).toBe(true);
    expect(g.cage).toBe(true);
    expect(g.cageK).toBe(0);
    expect(g.landed).toBe(false);
    expect(g.clanked).toBe(0);
  });

  it('lands the cage inside the first second and clanks the three padlocks on one after another', () => {
    expect(GAG.landMs).toBeLessThanOrEqual(800);
    expect(gagAt(GAG.landMs - 1).landed).toBe(false);
    expect(gagAt(GAG.landMs).landed).toBe(true);
    const counts = [0, 1, 2].map((i) => gagAt((GAG.locksAtMs[i] ?? 0) + GAG.lockDropMs).clanked);
    expect(counts).toEqual([1, 2, 3]);
    expect((GAG.locksAtMs[2] ?? 0) + GAG.lockDropMs).toBeLessThanOrEqual(1100);
  });

  it('waves at the player while he swings, then flaps away, all over by 1.5 s', () => {
    expect(gagAt(GAG.gestureFromMs + 10).waveK).toBeGreaterThan(0);
    expect(gagAt(GAG.gestureToMs + 10).waveK).toBe(-1);
    expect(gagAt(GAG.exitToMs).villain).toBe(false);
    expect(GAG.exitToMs).toBeLessThanOrEqual(1500);
    expect(gagAt(GAG.pipsFromMs + GAG.lockFadeMs + GAG.exitToMs).over).toBe(true);
  });

  it('hands the padlocks to the pips (mine fade as they take over)', () => {
    expect(gagAt(GAG.pipsFromMs - 1).pipsOwn).toBe(false);
    expect(gagAt(GAG.pipsFromMs).lockAlpha).toBe(1);
    expect(gagAt(GAG.pipsFromMs + GAG.lockFadeMs).lockAlpha).toBe(0);
  });

  it('squashes the landing cage and settles it back to plain', () => {
    expect(landSquash(0, 0.2)).toBe(1);
    expect(landSquash(0.05, 0.2)).toBeLessThan(1);
    expect(landSquash(1, 0.2)).toBe(1);
  });
});

describe('the corner cage clock', () => {
  it('is 0 before the landing, held at the landing until his first bang, then runs', () => {
    expect(cornerClock(GAG.landMs - 1, 2720, null)).toBe(0);
    expect(cornerClock(GAG.landMs, 2720, null)).toBe(2720);
    expect(cornerClock(8000, 2720, null)).toBe(2720);
    expect(cornerClock(9500, 2720, 9000)).toBe(3220);
  });
});

describe('the payoff', () => {
  it('waits for the first padlock to pop, then a beat', () => {
    expect(payoffStarts(0, null)).toBe(false);
    expect(payoffStarts(100 + PAYOFF.afterLockMs - 1, 100)).toBe(false);
    expect(payoffStarts(100 + PAYOFF.afterLockMs, 100)).toBe(true);
    expect(payoffStarts(PAYOFF.waitLockMaxMs, null)).toBe(true);
  });

  it('never talks over a level-up badge, but gives up waiting at the hard limit', () => {
    expect(payoffStarts(PAYOFF.waitLockMaxMs, 0, true)).toBe(false);
    expect(payoffStarts(PAYOFF.hardMaxMs, 0, true)).toBe(true);
  });

  it('is short: swoop, two bangs, the banner, wave 2 released, gone within two seconds', () => {
    expect(payoffMs()).toBeLessThanOrEqual(2000);
    expect(payoffAt(0).swoopK).toBe(0);
    expect(payoffAt(PAYOFF.swoopMs).swoopK).toBe(1);
    expect(payoffAt(PAYOFF.tapsAtMs[1] ?? 0).taps).toBe(2);
    expect(payoffAt(PAYOFF.tapsAtMs[0] ?? 0).lunge).toBeCloseTo(1, 5);
    expect(payoffAt(PAYOFF.bannerAtMs).banner).toBe(true);
    expect(payoffAt(PAYOFF.releaseAtMs - 1).released).toBe(false);
    expect(payoffAt(PAYOFF.releaseAtMs).released).toBe(true);
    expect(payoffAt(PAYOFF.exitToMs).done).toBe(true);
  });
});
