import { describe, expect, it } from 'vitest';

import { CHIP } from '../../src/scenes/carnival/unlock/chip/chip.data';
import {
  arrowHop,
  chipPlus,
  chipPop,
  chipPower,
  chipScale,
  chipShows,
  plusAtMs,
  ringRadius,
} from '../../src/scenes/carnival/unlock/chip/chipRules';
import { launcherDef } from '../../src/scenes/carnival/launchers/launcherDefs';
import { CARNIVAL_LADDER } from '../../src/scenes/carnival/launchers/catalogRules';
import { moneyText } from '../../src/scenes/carnival/purse/purseRules';

describe('the upgrade chip', () => {
  it('shows only for a step up', () => {
    expect(chipShows(230, 260)).toBe(true);
    expect(chipShows(260, 260)).toBe(false);
    expect(chipShows(300, 260)).toBe(false);
    expect(chipShows(Number.NaN, 260)).toBe(false);
  });

  it('rolls POWER from the old launcher to the new one over 400 ms, then holds it', () => {
    expect(CHIP.rollMs).toBe(400);
    expect(chipPower(230, 260, 0)).toBe(230);
    expect(chipPower(230, 260, CHIP.rollFromMs)).toBe(230);
    const mid = chipPower(230, 260, CHIP.rollFromMs + CHIP.rollMs / 2);
    expect(mid).toBeGreaterThan(230);
    expect(mid).toBeLessThan(260);
    expect(chipPower(230, 260, CHIP.rollFromMs + CHIP.rollMs)).toBe(260);
    expect(chipPower(230, 260, 5000)).toBe(260);
  });

  it('pops "+N" as the roll ends and keeps it 900 ms, fading at the end', () => {
    expect(chipPlus(230, 260, plusAtMs() - 1).scale).toBe(0);
    const pop = chipPlus(230, 260, plusAtMs());
    expect(pop.amount).toBe(30);
    expect(pop.scale).toBeCloseTo(CHIP.plusPop);
    expect(chipPlus(230, 260, plusAtMs() + 400)).toEqual({ amount: 30, scale: 1, alpha: 1 });
    expect(chipPlus(230, 260, plusAtMs() + CHIP.plusMs - 50).alpha).toBeLessThan(1);
    expect(chipPlus(230, 260, plusAtMs() + CHIP.plusMs).scale).toBe(0);
  });

  it('grows its ring from 9 to 16 px over 300 ms', () => {
    expect(ringRadius(0)).toBeCloseTo(9);
    expect(ringRadius(150)).toBeGreaterThan(9);
    expect(ringRadius(300)).toBeCloseTo(16);
    expect(ringRadius(2000)).toBeCloseTo(16);
  });

  it('hops the arrow once and settles', () => {
    expect(arrowHop(0)).toBeCloseTo(0);
    expect(arrowHop(CHIP.hopMs / 2)).toBeCloseTo(-CHIP.hopPx);
    expect(arrowHop(CHIP.hopMs)).toBe(0);
  });

  it('pops in and stays at its own size beside a docked name', () => {
    expect(chipPop(0)).toBeCloseTo(CHIP.popFrom);
    expect(chipPop(CHIP.popMs)).toBeCloseTo(1);
    expect(chipScale(0.55, 0.55)).toBeCloseTo(1);
    expect(chipScale(0.4, 0.55)).toBeLessThan(1);
  });

  it('is a step up at every rung of the ladder, and its numbers stay short', () => {
    for (let i = 1; i < CARNIVAL_LADDER.length; i++) {
      const a = launcherDef(CARNIVAL_LADDER[i - 1])?.powerRating ?? 0;
      const b = launcherDef(CARNIVAL_LADDER[i])?.powerRating ?? 0;
      expect(chipShows(a, b)).toBe(true);
      expect(moneyText(b).length).toBeLessThanOrEqual(5);
      expect(`+${moneyText(b - a)}`.length).toBeLessThanOrEqual(6);
    }
  });
});
