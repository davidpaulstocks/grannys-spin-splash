import { afterEach, describe, expect, it } from 'vitest';

import { PLATE } from '../../src/r3d/lean/lean.data';
import { leanNow, setLean } from '../../src/r3d/lean/leanNow';
import { leanFor, moved, plateDue, plateSize } from '../../src/r3d/lean/leanRules';
import { LEAN_REDUCED, TIER_PLANS } from '../../src/r3d/quality/quality.data';
import { planOf } from '../../src/r3d/quality/tierNow';

describe('who draws into one canvas', () => {
  it('every Android phone, even one that says it is strong, and whatever starts below full', () => {
    expect(leanFor(true, null, true, true, 'full')).toBe(true);
    expect(leanFor(true, null, true, true, 'reduced')).toBe(true);
    expect(leanFor(true, null, true, false, 'mid')).toBe(true);
  });

  it('not a computer or an iPhone, nor where the 3D is not wanted', () => {
    expect(leanFor(true, null, true, false, 'full')).toBe(false);
    expect(leanFor(true, null, false, true, 'mid')).toBe(false);
  });

  it('the link says otherwise; the kill switch has the last word', () => {
    expect(leanFor(true, '1', true, false, 'full')).toBe(true);
    expect(leanFor(true, '0', true, true, 'mid')).toBe(false);
    expect(leanFor(false, '1', true, true, 'mid')).toBe(false);
  });
});

describe('the plate', () => {
  const still = { plane: 0, depth: 0 };
  const long = { ms: PLATE.restMs, frames: PLATE.restFrames };

  it('is smaller than the canvas and never nothing', () => {
    expect(plateSize(720, 1558, 0.75)).toEqual([540, 1169]);
    expect(plateSize(0, 0, 1)).toEqual([1, 1]);
  });

  it('is painted at first, then only when its rest is over in time and in frames', () => {
    expect(plateDue(null, still)).toBe(true);
    expect(plateDue({ ms: 16, frames: 1 }, still)).toBe(false);
    expect(plateDue(long, still)).toBe(true);
    expect(plateDue({ ...long, frames: PLATE.restFrames - 1 }, still)).toBe(false);
  });

  it('is painted at once when the ground under the bodies moves, a little later when only the depth slides', () => {
    const now = { ms: 16, frames: 1 };
    expect(plateDue(now, { plane: PLATE.planeShare, depth: 0 })).toBe(true);
    const slid = { plane: 0, depth: PLATE.depthShare };
    expect(plateDue(now, slid)).toBe(false);
    expect(plateDue({ ms: PLATE.slideMs, frames: PLATE.slideFrames }, slid)).toBe(true);
  });

  it('measures movement as a share of the view, by the point that moved most', () => {
    expect(moved([0, 0, 0.5], [0, 0.02, 0.4])).toBeCloseTo(0.05);
    expect(moved([1, 1], [1, 1])).toBe(0);
  });
});

describe('the lowest 3D tier', () => {
  afterEach(() => setLean(false));

  it('keeps a few bodies only where everything is one canvas', () => {
    expect(leanNow()).toBe(false);
    expect(planOf('reduced')).toBe(TIER_PLANS.reduced);
    setLean(true);
    expect(planOf('reduced')).toBe(LEAN_REDUCED);
    expect(LEAN_REDUCED.bodyCap).toBeLessThan(TIER_PLANS.mid.bodyCap);
    expect(planOf('mid')).toBe(TIER_PLANS.mid);
    expect(planOf('flat').bodies).toBe(false);
  });
});
