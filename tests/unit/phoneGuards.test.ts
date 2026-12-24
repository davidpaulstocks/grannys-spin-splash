import { describe, expect, it } from 'vitest';

import { contextPlan, RELOAD_AFTER_MS } from '../../src/systems/contextRules';
import { DOWNGRADE, newDowngrade, stepDowngrade } from '../../src/systems/frameDowngradeRules';
import { FrameBudget, FX_FRAME_BUDGET } from '../../src/scenes/carnival/fxBudget';
import { turnResumeFrom, turnResumeIn } from '../../src/scenes/carnival/turn/turnRules';

const run = (frames: number, ms: number, s = newDowngrade(), hidden = false): boolean => {
  let tripped = false;
  for (let i = 0; i < frames; i++) tripped = stepDowngrade(s, ms, hidden) || tripped;
  return tripped;
};

describe('the light mode on a slow phone', () => {
  it('stays off at a steady 30 frames a second', () => {
    const s = newDowngrade();
    expect(run(2000, 33, s)).toBe(false);
    expect(s.light).toBe(false);
  });
  it('trips after about three seconds well under 22 frames a second', () => {
    const s = newDowngrade();
    expect(run(40, 80, s)).toBe(false); // 3.2 s of frames, but the average is still climbing
    expect(run(40, 80, s)).toBe(true);
    expect(s.light).toBe(true);
    expect(run(10, 80, s)).toBe(false); // it trips once, and stays on
  });
  it('ignores a hidden page and frame gaps', () => {
    const s = newDowngrade();
    expect(run(200, 100, s, true)).toBe(false);
    expect(run(200, DOWNGRADE.gapMs + 1, s)).toBe(false);
    expect(s.slowForMs).toBe(0);
  });
  it('hysteresis: hovering between the lines neither trips nor resets', () => {
    const s = newDowngrade();
    run(30, 80, s);
    const held = s.slowForMs;
    expect(held).toBeGreaterThan(0);
    run(300, 40, s); // average settles at 40: between 34 and 45
    expect(s.slowForMs).toBeGreaterThan(0);
    expect(s.light).toBe(false);
    run(300, 16, s); // fast again: the clock runs down
    expect(s.slowForMs).toBe(0);
  });
});

describe('the frame budget in the light mode', () => {
  it('keeps a share of each kind', () => {
    let light = false;
    const b = new FrameBudget(FX_FRAME_BUDGET, () => light);
    expect(b.take('rings', 10)).toBe(FX_FRAME_BUDGET.rings);
    b.reset();
    light = true;
    expect(b.take('rings', 10)).toBe(1);
    expect(b.take('drops', 100)).toBe(12);
    expect(b.take('coins', 100)).toBe(7);
  });
});

describe('a lost drawing context', () => {
  it('waits, rebuilds when it comes back, reloads when it does not', () => {
    expect(contextPlan(100, false, false)).toBe('wait');
    expect(contextPlan(100, true, false)).toBe('rebuild');
    expect(contextPlan(RELOAD_AFTER_MS, false, false)).toBe('reload');
    expect(contextPlan(RELOAD_AFTER_MS * 4, false, true)).toBe('wait');
  });
});

describe('a turned phone keeps the run', () => {
  const state = {
    round: 0,
    wavesCleared: 2,
    waveInRound: 3,
    kills: 14,
    drenches: 2,
    roundMs: 41000,
    roundGold: 900,
    bossTries: 0,
  };
  it('carries the wave, the padlocks and the lap counts', () => {
    const r = turnResumeFrom({ wave: 3, broken: 1, state });
    expect(r).toMatchObject({ wave: 3, broken: 1, wavesCleared: 2, kills: 14, roundGold: 900 });
    expect(turnResumeIn({ placeId: 'garden', turn: r })).toEqual(r);
  });
  it('never carries the last padlock (the finale breaks it) and nothing for a fresh world', () => {
    expect(turnResumeFrom({ wave: 5, broken: 3, state })?.broken).toBe(2);
    const fresh = { ...state, wavesCleared: 0 };
    expect(turnResumeFrom({ wave: 1, broken: 0, state: fresh })).toBeNull();
    expect(turnResumeFrom({ wave: undefined, broken: undefined, state: fresh })).toBeNull();
  });
  it('reads nothing from start data without a resume', () => {
    expect(turnResumeIn(undefined)).toBeNull();
    expect(turnResumeIn({ placeId: 'garden' })).toBeNull();
    expect(turnResumeIn({ turn: { wave: 'x' } })).toBeNull();
  });
});
