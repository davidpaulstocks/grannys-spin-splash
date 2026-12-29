import { describe, expect, it } from 'vitest';
import {
  POP_TOTAL_MS,
  blowShare,
  bossHalves,
  heartChanges,
  heartStates,
  heartsThatFit,
  lastHeartPulses,
  popPose,
  ringLook,
  smearAlpha,
} from '../../src/scenes/carnival/bosshit/bossHitRules';
import { BLOW } from '../../src/scenes/carnival/bosshit/bosshit.data';
import { MIN_TELEGRAPH_S } from '../../src/scenes/carnival/jeopardy/jeopardy.data';

describe('boss hearts mapping', () => {
  it('full health is all hearts, none is zero', () => {
    expect(bossHalves(1, 6)).toBe(12);
    expect(bossHalves(0, 6)).toBe(0);
  });
  it('a sliver of health still shows a half heart', () => {
    expect(bossHalves(0.001, 6)).toBe(1);
  });
  it('each half is an equal slice', () => {
    expect(bossHalves(0.5, 6)).toBe(6);
    expect(bossHalves(0.75, 6)).toBe(9);
    expect(bossHalves(0.76, 6)).toBe(10);
  });
  it('never exceeds the row and never goes down as health rises', () => {
    let last = 0;
    for (let s = 0; s <= 1.0001; s += 0.01) {
      const h = bossHalves(s, 6);
      expect(h).toBeGreaterThanOrEqual(last);
      expect(h).toBeLessThanOrEqual(12);
      last = h;
    }
    expect(bossHalves(2, 6)).toBe(12);
  });
  it('states read left to right', () => {
    expect(heartStates(5, 3)).toEqual(['full', 'full', 'half']);
    expect(heartStates(0, 3)).toEqual(['empty', 'empty', 'empty']);
  });
  it('a cascade pops the last heart first', () => {
    expect(heartChanges(6, 2, 3).map((c) => c.heart)).toEqual([2, 1]);
    expect(heartChanges(4, 4, 3)).toEqual([]);
    expect(heartChanges(4, 3, 3)).toEqual([{ heart: 1, to: 'half' }]);
  });
  it('refilling lists hearts that come back', () => {
    expect(heartChanges(2, 6, 3).every((c) => c.to === 'full')).toBe(true);
  });
  it('the last heart pulses only while the boss is alive', () => {
    expect(lastHeartPulses(0)).toBe(false);
    expect(lastHeartPulses(1)).toBe(true);
    expect(lastHeartPulses(2)).toBe(true);
    expect(lastHeartPulses(3)).toBe(false);
  });
  it('the row shrinks to fit a narrow screen but keeps 3', () => {
    expect(heartsThatFit(1000, 34)).toBe(6);
    expect(heartsThatFit(100, 34)).toBe(3);
  });
});

describe('boss hit timings', () => {
  it('the warning is at least as long as the fairness floor', () => {
    expect(MIN_TELEGRAPH_S).toBeGreaterThan(0.7);
  });
  it('the ring swells and reddens toward the blow', () => {
    expect(ringLook(1, 0).scale).toBeGreaterThan(ringLook(0, 0).scale);
    expect(ringLook(1, 0).alpha).toBeGreaterThan(ringLook(0, 0).alpha);
  });
  it('smear grows with speed and is capped', () => {
    expect(smearAlpha(0)).toBe(0);
    expect(smearAlpha(1e6)).toBeLessThanOrEqual(0.85);
  });
  it('the heart pop swells, cracks, falls and ends', () => {
    expect(popPose(0).phase).toBe('swell');
    expect(popPose(BLOW.pop.swellMs + BLOW.pop.holdMs + 1).phase).toBe('crack');
    expect(popPose(POP_TOTAL_MS - 1).phase).toBe('fall');
    expect(popPose(POP_TOTAL_MS + 1).phase).toBe('done');
  });
  it('a smaller source is lighter', () => {
    expect(blowShare(true)).toBe(1);
    expect(blowShare(false)).toBeLessThan(1);
  });
});
