import { afterEach, describe, expect, it } from 'vitest';

import {
  PRESS_STALE_MS,
  PressOwner,
  isStale,
  staleIds,
} from '../../src/scenes/carnival/controls/pressWatch';
import {
  claim,
  isClaimed,
  resetClaimsForTest,
  sweepClaims,
  unclaim,
} from '../../src/scenes/carnival/controls/schemeTypes';

describe('press watchdog rules', () => {
  it('a press is stale only once its pointer is up and it is old enough', () => {
    expect(isStale(0, PRESS_STALE_MS, false)).toBe(true);
    expect(isStale(0, PRESS_STALE_MS - 1, false)).toBe(false);
    // A finger still held down is never taken away, however long.
    expect(isStale(0, 60_000, true)).toBe(false);
    // After a pause the age does not matter.
    expect(isStale(100, 100, false, 0)).toBe(true);
  });

  it('lists the stale ids of a set of taken pointers', () => {
    const taken = new Map([
      [1, 0],
      [2, 0],
      [3, 2500],
    ]);
    const down = (id: number): boolean => id === 2;
    expect(staleIds(taken, 3000, down)).toEqual([1]);
    expect(staleIds(taken, 3000, down, 0)).toEqual([1, 3]);
  });

  it('a press owner follows one pointer and drops a stale one', () => {
    const own = new PressOwner();
    own.take(1, 0);
    expect(own.id).toBe(1);
    expect(own.dropIfStale(1000, () => false)).toBe(false);
    expect(own.dropIfStale(PRESS_STALE_MS, () => true)).toBe(false);
    expect(own.dropIfStale(PRESS_STALE_MS, () => false)).toBe(true);
    expect(own.id).toBeNull();
    expect(own.dropIfStale(PRESS_STALE_MS * 2, () => false)).toBe(false);
  });
});

describe('claims', () => {
  afterEach(() => resetClaimsForTest());

  it('a claim whose release was never heard is let go after 3 s with its pointer up', () => {
    claim(1);
    const t = performance.now();
    expect(sweepClaims(t + 10, () => false)).toEqual([]);
    expect(isClaimed(1)).toBe(true);
    expect(sweepClaims(t + PRESS_STALE_MS + 10, () => false)).toEqual([1]);
    expect(isClaimed(1)).toBe(false);
  });

  it('a claim held by a finger still down stays', () => {
    claim(2);
    expect(sweepClaims(performance.now() + 60_000, (id) => id === 2)).toEqual([]);
    expect(isClaimed(2)).toBe(true);
    unclaim(2);
    expect(isClaimed(2)).toBe(false);
  });

  it('after a pause every claim with its pointer up goes at once', () => {
    claim(1);
    claim(3);
    expect(sweepClaims(performance.now(), (id) => id === 3, 0)).toEqual([1]);
    expect(isClaimed(3)).toBe(true);
  });
});
