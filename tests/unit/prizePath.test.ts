import { describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { PRIZE_EVERY, PRIZES } from '../../src/scenes/concert/prizePath.data';
import {
  claimablePrizes,
  claimPrize,
  currentStep,
  isPrizeStep,
  nextPrizeStep,
  pathNodes,
  prizeAt,
  stepsToNextPrize,
} from '../../src/scenes/concert/prizePath';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

function freed(n: number, over: Partial<SaveData> = {}): SaveData {
  localStorage.clear();
  const base = new SaveManager().load();
  const concert = Object.fromEntries(
    MAP_PLACES.slice(0, n).map((p) => [p.id, { seats: 8, padlocks: 3 }]),
  );
  return { ...base, concert, ...over };
}

describe('the prize path', () => {
  it('makes every fifth step a prize', () => {
    expect([1, 4, 5, 6, 10, 15].map(isPrizeStep)).toEqual([false, false, true, false, true, true]);
    expect(isPrizeStep(0)).toBe(false);
  });
  it('the current step is one past the bandleaders freed', () => {
    expect(currentStep(freed(0))).toBe(1);
    expect(currentStep(freed(7))).toBe(8);
  });
  it('counts the steps to the next prize', () => {
    expect(stepsToNextPrize(freed(0))).toBe(5);
    expect(stepsToNextPrize(freed(2))).toBe(3);
    expect(stepsToNextPrize(freed(4))).toBe(1);
    expect(stepsToNextPrize(freed(5))).toBe(0);
    expect(stepsToNextPrize(freed(5, { prizesClaimed: [5] }))).toBe(5);
  });
  it('names the next unclaimed prize step', () => {
    expect(nextPrizeStep(freed(6))).toBe(5);
    expect(nextPrizeStep(freed(6, { prizesClaimed: [5] }))).toBe(10);
  });
  it('has contents only on prize steps, growing, with real blasters', () => {
    expect(prizeAt(3)).toBeNull();
    expect(prizeAt(5)?.coins).toBe(PRIZES[0].coins);
    expect(prizeAt(25)).toBe(PRIZES[4]);
    expect(prizeAt(50)).toBe(PRIZES[PRIZES.length - 1]);
    for (let i = 1; i < PRIZES.length; i += 1)
      expect(PRIZES[i].coins).toBeGreaterThan(PRIZES[i - 1].coins);
    for (const p of PRIZES)
      if (p.blasterId) expect(GUN_DEFS.some((g) => g.id === p.blasterId)).toBe(true);
    expect(PRIZE_EVERY).toBe(5);
  });
  it('lists claimable prizes and claims them one at a time, paying coins and a blaster', () => {
    let save = freed(10, { vault: 100 });
    expect(claimablePrizes(save)).toEqual([5, 10]);
    save = claimPrize(save);
    expect(save.prizesClaimed).toEqual([5]);
    expect(save.vault).toBe(100 + PRIZES[0].coins);
    expect(save.unlockedGuns).toContain(PRIZES[0].blasterId);
    save = claimPrize(save);
    expect(save.prizesClaimed).toEqual([5, 10]);
    expect(claimPrize(save)).toBe(save);
  });
  it('does not claim a prize not yet reached', () => {
    const save = freed(4);
    expect(claimPrize(save)).toBe(save);
  });
  it('draws a window of nodes with done, current and future states', () => {
    const nodes = pathNodes(freed(4));
    expect(nodes[0].step).toBe(3);
    expect(nodes.find((n) => n.state === 'current')?.step).toBe(5);
    expect(nodes.find((n) => n.step === 5)?.kind).toBe('prize');
    expect(nodes.filter((n) => n.state === 'done').map((n) => n.step)).toEqual([3, 4]);
    expect(pathNodes(freed(0))[0].step).toBe(1);
  });
});
