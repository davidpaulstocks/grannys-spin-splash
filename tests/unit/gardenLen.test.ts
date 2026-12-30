import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));
vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import { afterBossS } from '../../src/dev/sessionModel';
import { BT_EXPERIMENTS, FORCEABLE_EXPERIMENTS } from '../../src/systems/experiments.data';
import { featureOn } from '../../src/systems/featureSwitch';
import {
  GARDENLEN_DEALT,
  GARDEN_QUICK,
  QUICK_ALIVE_MARKS_S,
  QUICK_MARKS,
  QUICK_PACE,
} from '../../src/scenes/carnival/gardenlen/gardenLen.data';
import {
  quickRulesOn,
  lenFor,
  quickPace,
  resetGardenLen,
} from '../../src/scenes/carnival/gardenlen/gardenLen';
import { bossDue, fullMark } from '../../src/scenes/carnival/barfull/barfullRules';
import { locksBroken, lockProgress } from '../../src/scenes/carnival/arcRules';
import { gateLockProgress } from '../../src/scenes/carnival/waves/waveRules';
import { lockMarks, PLAIN_MARKS, useMarksFor } from '../../src/scenes/carnival/gardenlen/lockMarks';
import {
  plugQuickMarks,
  quickAlive,
  resetQuickMarks,
} from '../../src/scenes/carnival/gardenlen/quickMarks';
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
    expect(paceFor('garden').slots).toEqual([1, 2]);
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
  it('is reported by its six alive marks, once each, only through a live sink or the data switch', () => {
    const got: string[] = [];
    resetQuickMarks();
    quickAlive('quick', 30);
    expect(measure).not.toHaveBeenCalled();
    plugQuickMarks((c, w) => got.push(`${c}/${w}`));
    for (let i = 0; i < 2; i++) for (const s of QUICK_ALIVE_MARKS_S) quickAlive('quick', s);
    quickAlive('long', 60);
    expect(got).toEqual([
      'gardenlen-quick/alive-30',
      'gardenlen-quick/alive-60',
      'gardenlen-quick/alive-180',
      'gardenlen-long/alive-60',
    ]);
    resetQuickMarks();
    quickAlive('quick', 30, true);
    expect(measure.mock.calls).toEqual([['gardenlen-quick', 'alive-30', 'start']]);
  });
});

describe("the quick Garden's padlocks", () => {
  beforeEach(() => {
    resetGardenLen('quick');
    useMarksFor('garden');
  });
  afterEach(() => {
    resetGardenLen();
    useMarksFor('garden');
  });

  it('read 7, 18 and 36, light without waiting for a wave, and the free fill starts at 22 s', () => {
    expect(lockMarks()).toBe(QUICK_MARKS);
    expect(QUICK_MARKS.thresholds).toEqual([7, 18, 36]);
    expect(locksBroken(7, 0)).toBe(1);
    expect(locksBroken(18, 0)).toBe(2);
    expect(fullMark(0)).toBe(36);
    expect(QUICK_MARKS.holdMs).toBeLessThan(PLAIN_MARKS.holdMs);
    expect(bossDue(true, QUICK_MARKS.holdMs, 0, { calmMs: 1e9, maxMs: 1e9 })).toBe(true);
    expect(bossDue(true, QUICK_MARKS.holdMs - 1, 0, { calmMs: 1e9, maxMs: 1e9 })).toBe(false);
    expect(gateLockProgress(7, 0, 0, QUICK_PACE.lockAfter)).toBe(7);
    expect(lockProgress(0, 0, 22000)).toBe(0);
    expect(lockProgress(0, 0, 32000)).toBeCloseTo(20);
    // a lucky first splash cannot skip the story: no padlock before its time, the bar not before 25 s
    expect(lockProgress(60, 0, 3000)).toBeLessThan(7);
    expect(locksBroken(lockProgress(60, 0, 8000), 0)).toBe(1);
    expect(locksBroken(lockProgress(60, 0, 13000), 0)).toBe(2);
    expect(locksBroken(lockProgress(60, 0, 24000), 0)).toBe(2);
    expect(locksBroken(lockProgress(60, 0, 25000), 0)).toBe(3);
    expect(PLAIN_MARKS.earliestMs).toEqual([]);
  });
  it('are exactly the plain game elsewhere, in the long arm and with ?quick=0', () => {
    useMarksFor('kitchen');
    expect(lockMarks()).toBe(PLAIN_MARKS);
    expect(fullMark(0)).toBe(54);
    expect(gateLockProgress(40, 0, 0, [1, 3])).toBeLessThan(12);
    resetGardenLen('long');
    useMarksFor('garden');
    expect(lockMarks()).toBe(PLAIN_MARKS);
    expect(locksBroken(7, 0)).toBe(0);
    expect(quickRulesOn(' ?quick=0'.trim(), true)).toBe(false);
    expect(quickRulesOn('', true)).toBe(true);
    expect(quickRulesOn('?quick=0', false)).toBe(true);
  });
});
