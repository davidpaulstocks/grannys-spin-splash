import { describe, expect, it } from 'vitest';

import { walkThroughStop } from '../../src/scenes/game/walkThrough';
import { SaveManager } from '../../src/systems/SaveManager';
import type { GigResultData } from '../../src/types/sceneData';

const result = (over: Partial<GigResultData>): GigResultData => ({
  score: 500,
  worldId: 'garden',
  previousBest: 0,
  isNewBest: true,
  targets: [60, 430, 860],
  peakFullSpinners: 3,
  totalSpinners: 4,
  reachedFrenzy: true,
  gig: 0,
  stars: 2,
  newStars: 2,
  starCoins: 400,
  ...over,
});

function saveWithStars(stars: number[]): ReturnType<SaveManager['load']> {
  localStorage.clear();
  const save = new SaveManager().load();
  return { ...save, hasPlayed: true, gigStars: { ...save.gigStars, garden: stars } };
}

describe('walking straight on to the next gig', () => {
  it('goes on to the next gig of the venue after a gig that was passed', () => {
    const save = saveWithStars([2, 0, 0, 0, 0, 0, 0, 0]);
    expect(walkThroughStop(result({}), save)).toEqual({ venueId: 'garden', gig: 1 });
  });

  it('shows the results screen after a gig that was failed', () => {
    const save = saveWithStars([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(walkThroughStop(result({ stars: 0, newStars: 0 }), save)).toBeNull();
  });

  it('shows the results screen when a granny has joined', () => {
    const save = saveWithStars([2, 0, 0, 0, 0, 0, 0, 0]);
    expect(walkThroughStop(result({ joinedGrannies: ['punk'] }), save)).toBeNull();
  });

  it('shows the results screen at the end of a venue', () => {
    const save = saveWithStars([1, 1, 1, 1, 1, 1, 1, 1]);
    expect(walkThroughStop(result({ gig: 7, stars: 1, newStars: 0 }), save)).toBeNull();
  });
});
