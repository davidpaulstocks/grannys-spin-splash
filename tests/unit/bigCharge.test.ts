import { describe, expect, it } from 'vitest';

import { BIG_RING, CHAIN } from '../../src/scenes/carnival/bigcharge/bigcharge.data';
import {
  blastRadius,
  heatColour,
  jitterAmp,
  phaseOf,
  ringRadius,
  ringShare,
  sparkRate,
} from '../../src/scenes/carnival/bigcharge/bigRules';
import {
  chainEnd,
  chainTargets,
  hopPay,
  hopTimes,
  type ChainSpot,
} from '../../src/scenes/carnival/bigcharge/chainRules';
import { SUPER } from '../../src/scenes/carnival/superbomb/superbomb.data';

const spot = (id: number, x: number, y = 0): ChainSpot => ({ id, x, y, r: 30 });

describe('the big charge ring', () => {
  it('starts only after the deliberate hold, never for a flick', () => {
    const d = SUPER.delayMs / SUPER.holdMs;
    expect(ringShare(d * 0.9)).toBe(0);
    expect(ringShare(d + 0.01)).toBeGreaterThan(0);
    expect(ringShare(1)).toBe(1);
    expect(SUPER.delayMs).toBeGreaterThanOrEqual(400);
  });
  it('knows its phases', () => {
    expect(phaseOf(0, false)).toBe('idle');
    expect(phaseOf(0.1, false)).toBe('hold');
    expect(phaseOf(0.6, false)).toBe('build');
    expect(phaseOf(1, true)).toBe('ready');
  });
  it('is big, and bounded', () => {
    expect(ringRadius(720)).toBeGreaterThanOrEqual(BIG_RING.minPx);
    expect(ringRadius(5000)).toBe(BIG_RING.maxPx);
    expect(ringRadius(10)).toBe(BIG_RING.minPx);
  });
  it('goes from gold to white-hot', () => {
    expect(heatColour(0)).toBe(0xffc93c);
    expect(heatColour(1)).toBe(0xfff6d8);
    expect(heatColour(0.55)).toBe(0xff9a3a);
  });
  it('sparks and shake grow with the charge', () => {
    expect(sparkRate(1)).toBeGreaterThan(sparkRate(0));
    expect(jitterAmp(0)).toBe(0);
    expect(jitterAmp(1)).toBeGreaterThan(jitterAmp(0.5));
  });
  it('the strike splashes wider than the plain bomb', () => {
    expect(blastRadius(true)).toBe(SUPER.splashPx.upright);
    expect(SUPER.sizeMul).toBeGreaterThanOrEqual(2.4);
  });
});

describe('the chain', () => {
  it('leaps nearest first and never back to a creature already hit', () => {
    const list = chainTargets(
      { x: 0, y: 0 },
      [spot(1, 100), spot(2, 60), spot(3, 160), spot(9, 30)],
      new Set([9]),
      120,
    );
    expect(list.map((s) => s.id)).toEqual([2, 1, 3]);
  });
  it('stops where nothing is within reach, and at the cap', () => {
    expect(chainTargets({ x: 0, y: 0 }, [spot(1, 500)], new Set(), 120)).toEqual([]);
    const many = Array.from({ length: 20 }, (_, i) => spot(i + 1, (i + 1) * 50));
    expect(chainTargets({ x: 0, y: 0 }, many, new Set(), 120)).toHaveLength(CHAIN.maxHops);
  });
  it('measures reach from each creature, not the start', () => {
    const line = [spot(1, 100), spot(2, 200), spot(3, 300)];
    expect(chainTargets({ x: 0, y: 0 }, line, new Set(), 110)).toHaveLength(3);
  });
  it('is seen hop by hop and always under the cap', () => {
    for (let n = 1; n <= CHAIN.maxHops; n++) {
      const t = hopTimes(n);
      expect(t[0]).toBe(CHAIN.startMs);
      for (let i = 1; i < n; i++) expect(t[i] - t[i - 1]).toBeGreaterThanOrEqual(70);
      expect(chainEnd(n)).toBeLessThanOrEqual(CHAIN.totalMs);
    }
    expect(chainEnd(0)).toBe(0);
  });
  it('pays more each leap, bounded', () => {
    expect(hopPay(1)).toBeGreaterThan(hopPay(0));
    expect(hopPay(50)).toBe(CHAIN.payCap);
  });
});
