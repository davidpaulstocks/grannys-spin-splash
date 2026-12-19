import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  forgivenFor,
  nextMilestone,
  padlockDue,
  padlockMilestones,
} from '../../src/scenes/concert/concertRules';
import { forgivenFull, fullBandMoment } from '../../src/scenes/concert/padlockRules';

const GARDEN = MAP_PLACES[0]?.id ?? 'garden';
const KITCHEN = MAP_PLACES[1]?.id ?? 'kitchen';

describe('the first earned padlock for a newcomer', () => {
  it('comes sooner in the first place (2, 3, 5 of 5) than elsewhere (3, 4, 5 of 5; 4, 6, 8 of 8)', () => {
    expect(padlockMilestones(5, GARDEN)).toEqual([2, 3, 5]);
    expect(padlockMilestones(5, KITCHEN)).toEqual([3, 4, 5]);
    expect(padlockMilestones(8)).toEqual([4, 6, 8]);
    expect(nextMilestone(5, 0, GARDEN)).toBe(2);
  });

  it('forgives one musician until the player has earned a padlock, and then none', () => {
    expect(forgivenFor(0)).toBe(1);
    // The first launch's promise flash breaks one padlock as a gift: it is not the player's own.
    expect(forgivenFor(1)).toBe(1);
    expect(forgivenFor(2)).toBe(0);
    expect(padlockDue(5, 2, 1, 0, GARDEN, 1)).toBe(true);
    expect(padlockDue(5, 2, 0, 0, GARDEN, 1)).toBe(false);
    expect(padlockDue(5, 2, 1, 0, GARDEN, 0)).toBe(false);
    expect(padlockDue(5, 1, 1, 0, GARDEN, 1)).toBe(false);
  });

  it('is a padlock, not a plain Frenzy, when one short with the padlock due', () => {
    expect(fullBandMoment(5, 2, 0, GARDEN, 1, 1)).toBe('padlock');
    expect(fullBandMoment(5, 2, 0, GARDEN, 1, 0)).toBe('frenzy');
    expect(fullBandMoment(5, 5, 2, GARDEN, 4, 1)).toBe('climax');
  });

  it('counts as nearly full only with forgiveness and a band of two or more', () => {
    expect(forgivenFull(3, 2, 1)).toBe(true);
    expect(forgivenFull(3, 1, 1)).toBe(false);
    expect(forgivenFull(3, 2, 0)).toBe(false);
    expect(forgivenFull(1, 1, 1)).toBe(false);
  });
});
