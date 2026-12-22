import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  LIVE_EXPERIMENTS,
  OPENING_EXPERIMENT,
  type ExperimentDef,
} from '../../src/systems/experiments.data';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import {
  armOf,
  assignArm,
  forcedArms,
  hashString,
  measureTagged,
  reportExperiments,
  resolveArm,
} from '../../src/systems/experiments';
import { saveManager } from '../../src/systems/SaveManager';

const THREE: ExperimentDef = { name: 'tri', arms: ['A', 'B', 'C'] };

describe('arm assignment', () => {
  it('is deterministic for a seed and name', () => {
    expect(hashString('7:opening')).toBe(hashString('7:opening'));
    expect(assignArm(12345, OPENING_EXPERIMENT)).toBe(assignArm(12345, OPENING_EXPERIMENT));
  });

  it('deals every arm, roughly evenly', () => {
    const counts: Record<string, number> = { A: 0, B: 0, C: 0 };
    for (let seed = 1; seed <= 3000; seed++) counts[assignArm(seed, THREE)]++;
    for (const arm of ['A', 'B', 'C']) expect(counts[arm]).toBeGreaterThan(800);
  });

  it('prefers a forced arm, then a stored valid arm, then deals', () => {
    expect(resolveArm(OPENING_EXPERIMENT, 5, { opening: 'gust' }, { opening: 'faded' })).toBe(
      'faded',
    );
    expect(resolveArm(OPENING_EXPERIMENT, 5, { opening: 'faded' }, {})).toBe('faded');
    expect(resolveArm(OPENING_EXPERIMENT, 5, { opening: 'Z' }, {})).toBe(
      assignArm(5, OPENING_EXPERIMENT),
    );
  });
});

describe('the test link', () => {
  it('forces a known arm only', () => {
    const defs = [OPENING_EXPERIMENT];
    expect(forcedArms('?arm=opening:faded', defs)).toEqual({ opening: 'faded' });
    expect(forcedArms('?arm=opening:Z', defs)).toEqual({});
    expect(forcedArms('?arm=other:A', defs)).toEqual({});
    expect(forcedArms('', defs)).toEqual({});
    expect(forcedArms('?arm=opening:faded')).toEqual({ opening: 'faded' });
  });
});

describe('persistence and reporting', () => {
  beforeEach(() => {
    localStorage.clear();
    measure.mockClear();
    saveManager.save({ ...saveManager.load(), experimentSeed: 0, experimentArms: {} });
  });

  it('keeps the dealt arm in the save and returns it again', () => {
    const arm = armOf(OPENING_EXPERIMENT);
    expect(saveManager.load().experimentArms.opening).toBe(arm);
    expect(saveManager.load().experimentSeed).toBeGreaterThan(0);
    expect(armOf(OPENING_EXPERIMENT)).toBe(arm);
  });

  it('tags a funnel moment with the arm under short fixed names', () => {
    const arm = armOf(OPENING_EXPERIMENT);
    measureTagged('minute', '3', [OPENING_EXPERIMENT]);
    expect(measure).toHaveBeenCalledWith('exp', `opening-${arm}`, 'minute-3');
  });

  it('has no live experiment until the lead switches one on', () => {
    expect(LIVE_EXPERIMENTS).toEqual([]);
  });

  it('reports the arm once a session', () => {
    reportExperiments([OPENING_EXPERIMENT]);
    reportExperiments([OPENING_EXPERIMENT]);
    expect(measure.mock.calls.filter((c) => c[0] === 'exp' && c[1] === 'opening')).toHaveLength(1);
  });
});
