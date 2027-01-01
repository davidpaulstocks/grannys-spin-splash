import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));
vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import { forceFastWorlds } from '../../src/scenes/carnival/fastworlds/fastWorlds';
import { afterBossS } from '../../src/dev/sessionModel';
import { BT_EXPERIMENTS, FORCEABLE_EXPERIMENTS } from '../../src/systems/experiments.data';
import { featureOn } from '../../src/systems/featureSwitch';
import {
  GARDENLEN_DEALT,
  GARDEN_QUICK,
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
import { armAlive, resetArmMarks } from '../../src/systems/armMarks';
import { GARDENLEN_MARKS } from '../../src/systems/armMarks.data';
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

  it('is the quick path for a Garden that is not the 40-second one, and is not dealt', () => {
    expect(GARDEN_QUICK).toBe(true);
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
    resetGardenLen('long');
    expect(quickPace('garden')).toBeNull();
    resetGardenLen('quick');
    expect(quickPace('garden')).toBe(QUICK_PACE);
    expect(quickPace('kitchen')).toBeNull();
    expect(paceFor('garden').slots).toEqual([1, 2, 4]);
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
  it('is reported by its six alive marks (through armMarks), once each', () => {
    resetArmMarks();
    for (let i = 0; i < 2; i++)
      for (const arm of ['quick', 'long'])
        for (const s of GARDENLEN_MARKS.marksS) armAlive(GARDENLEN_MARKS, arm, s);
    expect(measure.mock.calls.map((c) => c.join('/'))).toEqual(
      ['quick', 'long'].flatMap((a) => [30, 60, 180].map((s) => `gardenlen-${a}/alive-${s}/start`)),
    );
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
    // a lucky first splash cannot skip the story: no padlock before its time, the bar not before 26 s
    expect(lockProgress(60, 0, 3000)).toBeLessThan(7);
    expect(locksBroken(lockProgress(60, 0, 8000), 0)).toBe(1);
    expect(locksBroken(lockProgress(60, 0, 13000), 0)).toBe(2);
    expect(locksBroken(lockProgress(60, 0, 25000), 0)).toBe(2);
    expect(locksBroken(lockProgress(60, 0, 26000), 0)).toBe(3);
    expect(PLAIN_MARKS.earliestMs).toEqual([]);
  });
  it('are exactly the plain game elsewhere, in the long arm and with ?quick=0', () => {
    forceFastWorlds(false); // worlds two to five have marks of their own (`fastWorlds.test.ts`)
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
    forceFastWorlds(null);
  });
});
