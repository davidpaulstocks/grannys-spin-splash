import { beforeEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));
vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import { afterBossS } from '../../src/dev/sessionModel';
import { BT_EXPERIMENTS, FORCEABLE_EXPERIMENTS } from '../../src/systems/experiments.data';
import { featureOn } from '../../src/systems/featureSwitch';
import {
  GARDENLEN_DEALT,
  GARDEN_QUICK,
  QUICK_PACE,
} from '../../src/scenes/carnival/gardenlen/gardenLen.data';
import {
  gardenLenMark,
  lenFor,
  quickPace,
  resetGardenLen,
} from '../../src/scenes/carnival/gardenlen/gardenLen';
import { CASUAL_LOB, CHILD_LOB, fightBoss } from '../../src/scenes/carnival/skill/bossFightModel';
import { paceFor } from '../../src/scenes/carnival/waves/placePace';
import { paceTimeline } from '../../src/scenes/carnival/waves/paceTimeline';

const base = { search: '', links: true, dealt: () => null, quick: false };

describe('the feature switch', () => {
  it('is the data flag, put off by ?name=0 only where links work', () => {
    expect(featureOn('x', true, '', true)).toBe(true);
    expect(featureOn('x', true, '?x=0', true)).toBe(false);
    expect(featureOn('x', true, '?x=0', false)).toBe(true);
    expect(featureOn('x', true, '?x=1', true)).toBe(true);
    expect(featureOn('x', false, '?x=1', true)).toBe(false);
  });
});

describe('the Garden length', () => {
  beforeEach(() => {
    measure.mockClear();
    resetGardenLen();
  });

  it('is the long path unless something says otherwise, and is not dealt', () => {
    expect(GARDEN_QUICK).toBe(false);
    expect(GARDENLEN_DEALT).toBe(false);
    expect(BT_EXPERIMENTS.map((e) => e.name)).not.toContain('gardenlen');
    expect(FORCEABLE_EXPERIMENTS.map((e) => e.name)).toContain('gardenlen');
    expect(lenFor(base)).toBe('long');
    expect(lenFor({ ...base, quick: true })).toBe('quick');
  });
  it('follows a link first, then the deal, then the flag', () => {
    expect(lenFor({ ...base, search: '?garden=quick' })).toBe('quick');
    expect(lenFor({ ...base, search: '?arm=gardenlen:quick' })).toBe('quick');
    expect(lenFor({ ...base, search: '?garden=long', dealt: () => 'quick' })).toBe('long');
    expect(lenFor({ ...base, search: '?garden=quick', links: false })).toBe('long');
    expect(lenFor({ ...base, dealt: () => 'long', quick: true })).toBe('long');
    expect(lenFor({ ...base, search: '?garden=huh' })).toBe('long');
  });
  it('shapes the Garden only', () => {
    expect(quickPace('garden')).toBeNull();
    resetGardenLen('quick');
    expect(quickPace('garden')).toBe(QUICK_PACE);
    expect(quickPace('kitchen')).toBeNull();
    expect(paceFor('garden').slots).toEqual([1, 2, 3, 4]);
  });
  it('is walked by a casual player in about 100 to 120 s, and well under the long one', () => {
    const total = (lag: number, p: typeof CASUAL_LOB): number =>
      paceTimeline('garden', 1, lag).bossStartMs / 1000 +
      fightBoss('garden', p).ms / 1000 +
      afterBossS();
    resetGardenLen('long');
    const long = total(8000, CASUAL_LOB);
    resetGardenLen('quick');
    const casual = total(8000, CASUAL_LOB);
    const child = total(10000, CHILD_LOB);
    console.info(`garden s: long casual ${long}, quick casual ${casual}, quick child ${child}`);
    expect(casual).toBeGreaterThan(95);
    expect(casual).toBeLessThan(160);
    expect(casual).toBeLessThan(long - 20);
    expect(child).toBeLessThan(190);
  });
  it('is reported once each, by the quick arm alone and only while dealt', () => {
    resetGardenLen('quick');
    gardenLenMark('garden', 'start');
    expect(measure).not.toHaveBeenCalled();
    for (let i = 0; i < 2; i++) gardenLenMark('garden', 'start', true);
    gardenLenMark('garden', 'complete', true);
    gardenLenMark('kitchen', 'start', true);
    expect(measure.mock.calls).toEqual([
      ['gardenlen', 'quick', 'start'],
      ['gardenlen', 'quick', 'complete'],
    ]);
    resetGardenLen('long');
    gardenLenMark('garden', 'start', true);
    expect(measure).toHaveBeenCalledTimes(2);
  });
});
