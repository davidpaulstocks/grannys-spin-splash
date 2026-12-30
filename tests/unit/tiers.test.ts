import { describe, expect, it } from 'vitest';

import { TIER, TIER_PLANS } from '../../src/r3d/quality/quality.data';
import { TierWatch, startTier, tierFor } from '../../src/r3d/quality/tierRules';

const run = (w: TierWatch, tier: Parameters<TierWatch['frame']>[1], fps: number, ms: number) => {
  const out: string[] = [];
  for (let t = 0; t < ms; t += 1000 / fps) out.push(w.frame(1000 / fps, tier));
  return out;
};

describe('where a device starts', () => {
  const base = { handheld: true, ios: false, memory: 4, cores: 8 };
  it('puts computers and iPhones on full', () => {
    expect(startTier({ ...base, handheld: false })).toBe('full');
    expect(startTier({ ...base, ios: true, memory: 0, cores: 0 })).toBe('full');
  });
  it('puts an Android by what it admits to', () => {
    expect(startTier({ ...base, memory: 8, cores: 8 })).toBe('full');
    expect(startTier({ ...base, memory: 4, cores: 6 })).toBe('mid');
    expect(startTier({ ...base, memory: 0, cores: 0 })).toBe('mid');
    expect(startTier({ ...base, memory: 2, cores: 8 })).toBe('reduced');
    expect(startTier({ ...base, memory: 4, cores: 4 })).toBe('reduced');
  });
});

describe('the tiers', () => {
  it('get lighter down the ladder', () => {
    expect(TIER_PLANS.full.ratio).toBeGreaterThan(TIER_PLANS.mid.ratio);
    expect(TIER_PLANS.mid.ratio).toBeGreaterThan(TIER_PLANS.reduced.ratio);
    expect(TIER_PLANS.mid.bodyCap).toBeGreaterThan(0);
    expect(TIER_PLANS.reduced.bodies).toBe(false);
    expect(TIER_PLANS.mid.env || TIER_PLANS.mid.glow || TIER_PLANS.mid.air).toBe(false);
  });
});

describe('the watch', () => {
  it('stays on a smooth device', () => {
    const w = new TierWatch();
    expect(run(w, 'full', 60, 6000).every((v) => v === 'stay')).toBe(true);
  });
  it('steps down to what the frame rate asks, in the first window', () => {
    const w = new TierWatch();
    const v = run(w, 'full', 20, 4000);
    expect(v).toContain('down');
    expect(w.target).toBe('mid'); // one tier a window
    run(w, 'mid', 20, 4000);
    expect(w.target).toBe('reduced');
    const w2 = new TierWatch();
    run(w2, 'full', 34, 4000);
    expect(w2.target).toBe('mid');
    const w3 = new TierWatch();
    run(w3, 'full', 6, 6000);
    expect(w3.target).toBe('reduced'); // too slow for mid to be tried first
  });
  it('never turns the 3D off above the crawl, or in one slow window', () => {
    const w = new TierWatch();
    expect(run(w, 'reduced', TIER.offFps + 3, 12000)).not.toContain('off');
    const w2 = new TierWatch();
    const v = run(w2, 'reduced', TIER.offFps - 2, TIER.graceMs + TIER.windowMs * 1.5);
    expect(v).not.toContain('off');
  });
  it('turns it off only at the lowest tier after windows in a row at a crawl', () => {
    const w = new TierWatch();
    expect(run(w, 'reduced', 5, 10000)).toContain('off');
    const w2 = new TierWatch();
    expect(run(w2, 'full', 5, 10000)).not.toContain('off');
  });
  it('ignores a hidden tab and counts a step\'s grace again', () => {
    const w = new TierWatch();
    expect(w.frame(5000, 'full')).toBe('stay');
    expect(tierFor(w.fps)).toBe('full');
    run(w, 'full', 30, 4000);
    w.stepped();
    expect(run(w, 'mid', 30, TIER.graceMs - 100).every((v) => v === 'stay')).toBe(true);
  });
});
