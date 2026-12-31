import { beforeEach, describe, expect, it, vi } from 'vitest';

import { floorTier, lowestTier, revealAtOnce, settled, slowMayLeave } from '../../src/looklock/lookLockRules';
import { beginLook, deferTier, lookPhase, onPainted, resetLook, settleLook, stageOpened, whenLookReady } from '../../src/looklock/lookLock';
import { keepTier, resetTier, tierNow } from '../../src/r3d/quality/tierNow';
import { giveUp } from '../../src/r3d/creatures/holdRules';
import { LOOK_CEILING_MS } from '../../src/looklock/lookLock.data';

describe('the look lock rules', () => {
  it('decides a world once', () => {
    expect(settled('pending', 'stage')).toBe('stage');
    expect(settled('stage', 'painted')).toBe('stage');
    expect(settled('painted', 'stage')).toBe('painted');
    expect(settled('off', 'painted')).toBe('off');
  });
  it('reveals at once only while being decided', () => {
    expect(revealAtOnce('pending')).toBe(true);
    expect(revealAtOnce('stage')).toBe(false);
  });
  it('never lets a slow device take the 3D away with the lock on', () => {
    expect(slowMayLeave(true)).toBe(false);
    expect(slowMayLeave(false)).toBe(true);
  });
  it('keeps the lowest deferred tier, and never the flat painting', () => {
    expect(lowestTier(null, 'mid')).toBe('mid');
    expect(lowestTier('reduced', 'mid')).toBe('reduced');
    expect(floorTier('flat', true)).toBe('reduced');
    expect(floorTier('flat', false)).toBe('flat');
  });
  it('waits for a model as long as the curtain does with the lock on', () => {
    expect(giveUp(true, true, false)).toBeLessThan(LOOK_CEILING_MS);
    expect(giveUp(true, true, true)).toBeGreaterThanOrEqual(LOOK_CEILING_MS);
  });
});

describe('the look lock at run time', () => {
  beforeEach(() => {
    resetLook();
    resetTier();
  });
  it('is pending until the stage opens, then locked to the stage', async () => {
    const t = beginLook();
    expect(lookPhase()).toBe('pending');
    let ready = false;
    void whenLookReady().then(() => (ready = true));
    await Promise.resolve();
    expect(ready).toBe(false);
    stageOpened();
    settleLook('stage', t);
    await Promise.resolve();
    expect(ready).toBe(true);
    expect(lookPhase()).toBe('stage');
    settleLook('painted', t); // a late ceiling decides nothing
    expect(lookPhase()).toBe('stage');
  });
  it('takes every 3D part away when the ceiling settles on the paintings, for that world only', () => {
    const t = beginLook();
    const gone = vi.fn();
    onPainted(gone);
    settleLook('painted', t);
    expect(gone).toHaveBeenCalledTimes(1);
    expect(lookPhase()).toBe('painted');
    beginLook();
    expect(lookPhase()).toBe('pending');
  });
  it("ignores an earlier world's timer", () => {
    const old = beginLook();
    settleLook('stage', old);
    beginLook();
    settleLook('painted', old);
    expect(lookPhase()).toBe('pending');
  });
  it('keeps a slow phone\'s tier step for the next world, under the curtain', () => {
    beginLook();
    const before = tierNow();
    keepTier('full');
    expect(deferTier('reduced')).toBe(true);
    expect(tierNow()).toBe(before); // nothing changed mid-world
    beginLook(); // the next world
    expect(tierNow()).toBe('reduced');
  });
  it('never defers to the flat painting', () => {
    beginLook();
    deferTier('flat');
    beginLook();
    expect(tierNow()).toBe('reduced');
  });
});
