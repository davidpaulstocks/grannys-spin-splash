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
  it('comes sooner in the first place (3, 4, 8 of 8) than elsewhere (4, 6, 8)', () => {
    expect(padlockMilestones(8, GARDEN)).toEqual([3, 4, 8]);
    expect(padlockMilestones(8, KITCHEN)).toEqual([4, 6, 8]);
    expect(padlockMilestones(8)).toEqual([4, 6, 8]);
    expect(nextMilestone(8, 0, GARDEN)).toBe(3);
  });

  it('forgives one musician until the player has earned a padlock, and then none', () => {
    expect(forgivenFor(0)).toBe(1);
    // The first launch's promise flash breaks one padlock as a gift: it is not the player's own.
    expect(forgivenFor(1)).toBe(1);
    expect(forgivenFor(2)).toBe(0);
    expect(padlockDue(8, 3, 2, 0, GARDEN, 1)).toBe(true);
    expect(padlockDue(8, 3, 1, 0, GARDEN, 1)).toBe(false);
    expect(padlockDue(8, 3, 2, 0, GARDEN, 0)).toBe(false);
    expect(padlockDue(8, 2, 2, 0, GARDEN, 1)).toBe(false);
  });

  it('is a padlock, not a plain Frenzy, when one short with the padlock due', () => {
    expect(fullBandMoment(8, 3, 0, GARDEN, 2, 1)).toBe('padlock');
    expect(fullBandMoment(8, 3, 0, GARDEN, 2, 0)).toBe('frenzy');
    expect(fullBandMoment(8, 8, 2, GARDEN, 7, 1)).toBe('climax');
  });

  it('counts as nearly full only with forgiveness and a band of two or more', () => {
    expect(forgivenFull(3, 2, 1)).toBe(true);
    expect(forgivenFull(3, 1, 1)).toBe(false);
    expect(forgivenFull(3, 2, 0)).toBe(false);
    expect(forgivenFull(1, 1, 1)).toBe(false);
  });
});
