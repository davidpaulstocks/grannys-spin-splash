import { describe, expect, it, vi } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { PAINTS } from '../../src/entities/waterParticle/paints.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { padlocksBroken } from '../../src/scenes/concert/concertState';
import {
  PATH_HEAD_START,
  PRIZE_EVERY,
  PRIZE_TABLE,
  RECORD_AVG_MULT,
} from '../../src/scenes/concert/prizePath.data';
import {
  claimablePrizes,
  claimPrize,
  currentStep,
  isPrizeStep,
  nextPrizeStep,
  pathNodes,
  prizeAt,
  prizeStepsOfPlace,
  stepsReached,
  stepsToNextPrize,
} from '../../src/scenes/concert/prizePath';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

/** A save with `n` padlocks broken in order (three a town), the last town part-way. */
function broken(n: number, over: Partial<SaveData> = {}): SaveData {
  localStorage.clear();
  const base = new SaveManager().load();
  const concert: SaveData['concert'] = {};
  MAP_PLACES.forEach((p, i) => {
    const count = Math.max(0, Math.min(3, n - i * 3));
    if (count > 0) concert[p.id] = { seats: 8, padlocks: count };
  });
  return { ...base, concert, ...over };
}

describe('the prize path', () => {
  it('makes every fifth step a prize', () => {
    expect([1, 4, 5, 6, 10, 15].map(isPrizeStep)).toEqual([false, false, true, false, true, true]);
    expect(isPrizeStep(0)).toBe(false);
  });
  it('counts padlocks across the tour, plus the free first step', () => {
    expect(padlocksBroken(broken(0))).toBe(0);
    expect(padlocksBroken(broken(7))).toBe(7);
    expect(PATH_HEAD_START).toBe(1);
    expect(stepsReached(broken(0))).toBe(1);
    expect(currentStep(broken(0))).toBe(2);
    expect(stepsReached(broken(7))).toBe(8);
  });
  it('makes the fourth padlock claim prize 1', () => {
    expect(claimablePrizes(broken(3))).toEqual([]);
    expect(claimablePrizes(broken(4))).toEqual([5]);
    expect(claimablePrizes(broken(9))).toEqual([5, 10]);
  });
  it('counts the padlocks to the next prize', () => {
    expect(stepsToNextPrize(broken(0))).toBe(4);
    expect(stepsToNextPrize(broken(3))).toBe(1);
    expect(stepsToNextPrize(broken(4))).toBe(0);
    expect(stepsToNextPrize(broken(4, { prizesClaimed: [5] }))).toBe(5);
    expect(nextPrizeStep(broken(6, { prizesClaimed: [5] }))).toBe(10);
  });
  it('places each prize step inside the town whose padlock reaches it', () => {
    expect(prizeStepsOfPlace(1)).toEqual([]);
    expect(prizeStepsOfPlace(2)).toEqual([5]);
    expect(prizeStepsOfPlace(3)).toEqual([10]);
  });
  it('follows the table, then blasters and coin chests take turns', () => {
    expect(prizeAt(3)).toBeNull();
    expect(prizeAt(5)?.kind).toBe('blaster');
    expect(prizeAt(10)).toMatchObject({ kind: 'paint', paintId: 'rainbow' });
    expect(prizeAt(15)).toMatchObject({ kind: 'granny', grannyId: 'punk' });
    expect(prizeAt(50)).toBe(PRIZE_TABLE[9]);
    expect(prizeAt(55)?.kind).toBe('blaster');
    expect(prizeAt(60)?.kind).toBe('coins');
    expect(prizeAt(65)?.kind).toBe('blaster');
    for (const p of PRIZE_TABLE)
      if (p.paintId) expect(PAINTS.some((x) => x.id === p.paintId)).toBe(true);
    expect(PRIZE_EVERY).toBe(5);
    expect(RECORD_AVG_MULT).toBeGreaterThan(2.9);
  });
  it('gives two blasters, equips the higher, and pays bonus coins', () => {
    const save = broken(4, { vault: 100 });
    const after = claimPrize(save);
    expect(after.prizesClaimed).toEqual([5]);
    expect(after.vault).toBeGreaterThan(100);
    const top = GUN_LADDER.findIndex((g) => g.id === after.selectedGunId);
    const was = GUN_LADDER.findIndex((g) => g.id === save.selectedGunId);
    expect(top).toBeGreaterThan(was);
    expect(after.unlockedGuns).toContain(GUN_LADDER[top]?.id);
    expect(after.unlockedGuns).toContain(GUN_LADDER[top - 1]?.id);
    expect(claimPrize(after)).toBe(after);
  });
  it('applies a paint, a granny and a coin chest to exactly the right fields', () => {
    const paint = claimPrize(broken(9, { prizesClaimed: [5] }));
    expect(paint.ownedPaints).toEqual(['own', 'rainbow']);
    expect(paint.paint).toBe('rainbow');
    expect(paint.unlockedGuns).toEqual(broken(9).unlockedGuns);
    const granny = claimPrize(broken(14, { prizesClaimed: [5, 10] }));
    expect(granny.unlockedGrannies).toContain('punk');
    expect(granny.paint).toBe('own');
    const claimed = Array.from({ length: 11 }, (_, i) => (i + 1) * 5);
    const chest = claimPrize(broken(59, { prizesClaimed: claimed }));
    expect(chest.prizesClaimed).toContain(60);
    expect(chest.vault).toBeGreaterThan(broken(59).vault);
    expect(chest.unlockedGuns).toEqual(broken(59).unlockedGuns);
  });
  it('does not claim a prize not yet reached', () => {
    const save = broken(3);
    expect(claimPrize(save)).toBe(save);
  });
  it('draws a window of nodes with done, current and future states', () => {
    const nodes = pathNodes(broken(4));
    expect(nodes[0]?.step).toBe(4);
    expect(nodes.find((n) => n.state === 'current')?.step).toBe(6);
    expect(nodes.find((n) => n.step === 5)?.kind).toBe('prize');
    expect(pathNodes(broken(0))[0]?.step).toBe(1);
  });
});
