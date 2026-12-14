import { describe, expect, it } from 'vitest';

import {
  HELPER_CAP,
  HELPER_EVERY_MS,
  helperCount,
  quietest,
  throwOffset,
} from '../../src/scenes/show/helpers/helperRules';

describe('helpers', () => {
  it('none in the Garden, otherwise the rescued up to the cap', () => {
    expect(helperCount(0, 5)).toBe(0);
    expect(helperCount(1, 0)).toBe(0);
    expect(helperCount(2, 2)).toBe(2);
    expect(helperCount(9, 20)).toBe(HELPER_CAP);
  });

  it('aims at the quietest instrument that is free and not already full', () => {
    const items = [
      { speed: 40, blocked: false },
      { speed: 5, blocked: true },
      { speed: 10, blocked: false },
      { speed: 100, blocked: false },
    ];
    expect(quietest(items, 95)?.speed).toBe(10);
    expect(quietest([{ speed: 100, blocked: false }], 95)).toBeNull();
  });

  it('staggers throws across one period', () => {
    expect(throwOffset(0, 4)).toBe(0);
    expect(throwOffset(3, 4)).toBe(HELPER_EVERY_MS * 0.75);
  });
});
