import { describe, expect, it } from 'vitest';

import { gateCapMs, retryDue } from '../../src/scenes/concert/concertGateRules';

describe('concert art gate', () => {
  it('caps the first start at 3 s and later starts at 6 s', () => {
    expect(gateCapMs(true)).toBe(3000);
    expect(gateCapMs(false)).toBe(6000);
  });
  it('retries a failure once, and only with time left', () => {
    expect(retryDue(1, false, 500, 3000)).toBe(true);
    expect(retryDue(1, true, 500, 3000)).toBe(false);
    expect(retryDue(0, false, 500, 3000)).toBe(false);
    expect(retryDue(1, false, 2800, 3000)).toBe(false);
  });
});

import { placeCardDue } from '../../src/scenes/concert/placeCardRules';

describe('place name card', () => {
  it('shows for unfreed places after the Garden only', () => {
    expect(placeCardDue(0, false)).toBe(false);
    expect(placeCardDue(1, false)).toBe(true);
    expect(placeCardDue(1, true)).toBe(false);
    expect(placeCardDue(-1, false)).toBe(false);
  });
});
