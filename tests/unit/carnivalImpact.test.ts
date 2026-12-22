import { describe, expect, it } from 'vitest';

import { chooseExit } from '../../src/scenes/carnival/impact/exitRules';
import { spinFrame, splitPayout } from '../../src/scenes/carnival/coins/coinRules';
import {
  hitStopMs,
  impactStrength,
  nudgeAmount,
  recoilFor,
  sprayCount,
  wobbleRot,
} from '../../src/scenes/carnival/impact/impactRules';

describe('impact strength', () => {
  it('grows with the bomb, the chain and a bullseye; a graze and a tiny bomb are small', () => {
    expect(impactStrength(1, 10, 'hit')).toBeGreaterThan(impactStrength(1, 0, 'hit'));
    expect(impactStrength(1.6, 0, 'hit')).toBeGreaterThan(impactStrength(1, 0, 'hit'));
    expect(impactStrength(1, 0, 'bullseye')).toBeGreaterThan(impactStrength(1, 0, 'hit'));
    expect(impactStrength(1, 0, 'graze')).toBeLessThan(impactStrength(1, 0, 'hit'));
    expect(impactStrength(0.3, 0, 'graze')).toBeGreaterThanOrEqual(0.55);
    expect(impactStrength(9, 99, 'bullseye')).toBeLessThanOrEqual(2.1);
  });
  it('hit-stop is 40 to 80 ms and shorter on a slow phone', () => {
    expect(hitStopMs(2.1, false)).toBe(80);
    expect(hitStopMs(0.55, false)).toBe(40);
    expect(hitStopMs(2.1, true)).toBeLessThan(hitStopMs(2.1, false));
    const mid = hitStopMs(impactStrength(1, 4, 'hit'), false);
    expect(mid).toBeGreaterThanOrEqual(60);
    expect(mid).toBeLessThanOrEqual(80);
  });
  it('the nudge scales with strength and is capped', () => {
    expect(nudgeAmount(2)).toBeGreaterThan(nudgeAmount(0.6));
    expect(nudgeAmount(99)).toBeLessThanOrEqual(0.0045);
  });
  it('a small target spins more and a big hit knocks harder', () => {
    expect(recoilFor(1, true, 80).spin).toBeGreaterThan(recoilFor(1, true, 220).spin);
    expect(recoilFor(1.5, true, 120).knock).toBeGreaterThan(recoilFor(0.7, true, 120).knock);
    expect(recoilFor(1, false, 120).knock).toBeLessThan(recoilFor(1, true, 120).knock);
    expect(recoilFor(2.1, true, 120).squash).toBeLessThanOrEqual(1.7);
  });
  it('the spray grows with strength, is capped and halves on a slow phone', () => {
    expect(sprayCount(2, false)).toBeGreaterThan(sprayCount(0.6, false));
    expect(sprayCount(9, false)).toBeLessThanOrEqual(12);
    expect(sprayCount(1, true)).toBeLessThan(sprayCount(1, false));
    expect(sprayCount(0.1, true)).toBeGreaterThanOrEqual(3);
  });
  it('the wobble dies away to nothing', () => {
    expect(wobbleRot(0, 0.3, 380)).toBe(0);
    expect(Math.abs(wobbleRot(10, 0.3, 380))).toBeLessThan(0.02);
  });
});

describe('coin payouts', () => {
  it('splits a payout into singles, a stack or a heap that keep the total', () => {
    expect(splitPayout(3)).toEqual({ singles: 3, stacks: 0, heaps: 0 });
    const s = splitPayout(8);
    expect(s.stacks).toBe(1);
    expect(s.singles + 5).toBe(8);
    const h = splitPayout(20);
    expect(h.heaps).toBe(1);
    expect(h.singles + 10).toBe(20);
  });
  it('the spin frame cycles through four and offsets by phase', () => {
    const seen = new Set([0, 0.12, 0.23, 0.34].map((t) => spinFrame(t, 0)));
    expect(seen.size).toBeGreaterThanOrEqual(3);
    expect(spinFrame(0, 1)).not.toBe(spinFrame(0, 0));
  });
});

describe('dramatic exits', () => {
  it('never repeats the last exit and leaves treats and blockers to their own reaction', () => {
    for (let i = 0; i < 20; i++) {
      const r = i / 20;
      expect(chooseExit('plain', false, 'burst', r)).not.toBe('burst');
      expect(chooseExit('baddie', false, 'flop', r)).not.toBe('flop');
    }
    expect(chooseExit('treat', false, null, 0.5)).toBeNull();
    expect(chooseExit('blocker', false, null, 0.5)).toBeNull();
  });
  it('a bullseye takes a big exit and a roll of 1 stays in range', () => {
    expect(['burst', 'spinfly']).toContain(chooseExit('plain', true, null, 0.99));
    expect(chooseExit('thief', false, null, 1)).not.toBeNull();
  });
});
