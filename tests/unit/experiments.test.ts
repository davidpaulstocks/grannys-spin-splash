import { beforeEach, describe, expect, it, vi } from 'vitest';

import { COLOUR_EXPERIMENT, type ExperimentDef } from '../../src/systems/experiments.data';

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
    expect(hashString('7:colour')).toBe(hashString('7:colour'));
    expect(assignArm(12345, COLOUR_EXPERIMENT)).toBe(assignArm(12345, COLOUR_EXPERIMENT));
  });

  it('deals every arm, roughly evenly', () => {
    const counts: Record<string, number> = { A: 0, B: 0, C: 0 };
    for (let seed = 1; seed <= 3000; seed++) counts[assignArm(seed, THREE)]++;
    for (const arm of ['A', 'B', 'C']) expect(counts[arm]).toBeGreaterThan(800);
  });

  it('prefers a forced arm, then a stored valid arm, then deals', () => {
    expect(resolveArm(COLOUR_EXPERIMENT, 5, { colour: 'A' }, { colour: 'B' })).toBe('B');
    expect(resolveArm(COLOUR_EXPERIMENT, 5, { colour: 'B' }, {})).toBe('B');
    expect(resolveArm(COLOUR_EXPERIMENT, 5, { colour: 'Z' }, {})).toBe(
      assignArm(5, COLOUR_EXPERIMENT),
    );
  });
});

describe('the test link', () => {
  it('forces a known arm only', () => {
    expect(forcedArms('?arm=colour:B')).toEqual({ colour: 'B' });
    expect(forcedArms('?arm=colour:Z')).toEqual({});
    expect(forcedArms('?arm=other:A')).toEqual({});
    expect(forcedArms('')).toEqual({});
  });
});

describe('persistence and reporting', () => {
  beforeEach(() => {
    localStorage.clear();
    measure.mockClear();
    saveManager.save({ ...saveManager.load(), experimentSeed: 0, experimentArms: {} });
  });

  it('keeps the dealt arm in the save and returns it again', () => {
    const arm = armOf(COLOUR_EXPERIMENT);
    expect(saveManager.load().experimentArms.colour).toBe(arm);
    expect(saveManager.load().experimentSeed).toBeGreaterThan(0);
    expect(armOf(COLOUR_EXPERIMENT)).toBe(arm);
  });

  it('tags a funnel moment with the arm under short fixed names', () => {
    const arm = armOf(COLOUR_EXPERIMENT);
    measureTagged('minute', '3');
    expect(measure).toHaveBeenCalledWith('exp', `colour-${arm}`, 'minute-3');
  });

  it('reports the arm once a session', () => {
    reportExperiments();
    reportExperiments();
    expect(measure.mock.calls.filter((c) => c[0] === 'exp' && c[1] === 'colour')).toHaveLength(1);
  });
});
