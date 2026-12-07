import { describe, expect, it } from 'vitest';

import {
  badgeShare,
  blasterNeed,
  HOPS_BUDGET_MS,
  hopMs,
  savedShare,
  tourBeatMs,
  tourSpan,
} from '../../src/scenes/game/prizeRules';

const worlds = [
  { id: 'garden', starsToOpen: 0 },
  { id: 'workshop', starsToOpen: 6 },
  { id: 'kitchen', starsToOpen: 14 },
];

describe('the blaster on the score bar', () => {
  it('needs what the vault does not already hold', () => {
    expect(blasterNeed(600, 150)).toBe(450);
    expect(blasterNeed(600, 900)).toBe(0);
  });

  it('stands at the coins it needs, or at the end of the bar when out of reach', () => {
    expect(badgeShare(450, 900)).toBe(0.5);
    expect(badgeShare(5000, 900)).toBe(1);
    expect(badgeShare(0, 900)).toBe(0);
  });

  it('counts the vault and the gig toward its price', () => {
    expect(savedShare(100, 200, 600)).toBe(0.5);
    expect(savedShare(600, 200, 600)).toBe(1);
  });
});

describe('the stretch of stones between gigs', () => {
  it('runs from the last world opened to the next one locked', () => {
    expect(tourSpan(worlds, 0, 3)).toEqual({
      from: 0,
      to: 6,
      before: 0,
      after: 3,
      prizeId: 'workshop',
      opened: false,
    });
    expect(tourSpan(worlds, 6, 9)).toMatchObject({ from: 6, to: 14, prizeId: 'kitchen' });
  });

  it('opens the world when the stars reach it, and never walks past it', () => {
    expect(tourSpan(worlds, 4, 7)).toMatchObject({ after: 6, opened: true, prizeId: 'workshop' });
  });

  it('is nothing when no star was won or no world is left', () => {
    expect(tourSpan(worlds, 3, 3)).toBeNull();
    expect(tourSpan(worlds, 14, 17)).toBeNull();
  });

  it('keeps the hops inside their budget and waits longer for a reveal', () => {
    expect(hopMs(3) * 3).toBeLessThanOrEqual(HOPS_BUDGET_MS);
    expect(hopMs(12) * 12).toBeCloseTo(HOPS_BUDGET_MS);
    const plain = tourSpan(worlds, 0, 3);
    const opened = tourSpan(worlds, 4, 7);
    if (!plain || !opened) throw new Error('span missing');
    expect(tourBeatMs(opened)).toBeGreaterThan(tourBeatMs(plain));
  });
});
