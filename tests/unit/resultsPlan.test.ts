import { describe, expect, it } from 'vitest';

import { planMain, type MainPlanInput } from '../../src/scenes/results/resultsPlan';
import type { TourAdvice } from '../../src/systems/Progress';
import {
  elsewhereLine,
  gigTitle,
  opensLine,
  starsStillLine,
  starsToWinLine,
  stopLabel,
} from '../../src/ui/gigLines';

const garden = (gig: number) => ({ venueId: 'garden', gig });
/** The tour pointing at gig `gig` of the Garden, where `best` stars are held. */
const inGarden = (gig: number, best: number): TourAdvice => ({
  stop: garden(gig),
  venueName: 'Garden',
  best,
  locked: null,
});

function input(over: Partial<MainPlanInput>): MainPlanInput {
  return {
    passed: true,
    here: garden(2),
    onward: garden(3),
    stars: [3, 3, 1, 0, 0, 0, 0, 0],
    advice: inGarden(3, 0),
    joins: 'The Cello joins!',
    ...over,
  };
}

describe('the results main button', () => {
  it('is TRY AGAIN, here, after a miss', () => {
    const plan = planMain(input({ passed: false, onward: null }));
    expect(plan).toMatchObject({ label: '', icon: 'retry', target: garden(2), line: null });
    expect(plan.showRetry).toBe(false);
  });

  it('points at a gig with stars to win after a miss on a gig that already has all three', () => {
    const plan = planMain(
      input({
        passed: false,
        onward: null,
        stars: [3, 3, 3, 1, 0, 0, 0, 0],
        advice: inGarden(4, 0),
      }),
    );
    expect(plan).toMatchObject({ label: '5', icon: 'play', target: garden(4), showRetry: true });
    expect(plan.line).toContain('gig 5');
  });

  it('is NEXT GIG when the next gig up the ladder is unplayed', () => {
    const plan = planMain(input({}));
    expect(plan).toMatchObject({
      label: '',
      icon: 'play',
      target: garden(3),
      line: 'The Cello joins!',
    });
    expect(plan.showRetry).toBe(true);
  });

  it('sends a replay to the recommended gig, saying what is still to win there', () => {
    const plan = planMain(
      input({
        here: garden(0),
        onward: garden(1),
        stars: [3, 3, 3, 1, 3, 3, 3, 3],
        advice: inGarden(3, 1),
      }),
    );
    expect(plan).toMatchObject({
      label: '4',
      icon: 'play',
      target: garden(3),
      line: '2 stars still to win in gig 4',
    });
    expect(plan.showRetry).toBe(true);
  });

  it('stays TRY AGAIN when this gig is the one with stars left', () => {
    const plan = planMain(
      input({
        here: garden(1),
        onward: garden(2),
        stars: [3, 2, 3, 3, 3, 3, 3, 3],
        advice: inGarden(1, 2),
      }),
    );
    expect(plan).toMatchObject({
      label: '',
      icon: 'retry',
      target: garden(1),
      line: '1 star still to win in gig 2',
    });
    expect(plan.showRetry).toBe(false);
  });

  it('goes on to the next venue after the Grand Concert', () => {
    const next = { venueId: 'workshop', gig: 0 };
    const plan = planMain(
      input({
        here: garden(7),
        onward: next,
        stars: Array(8).fill(3),
        advice: null,
        joins: 'Next stop: Workshop!',
      }),
    );
    expect(plan).toMatchObject({
      label: '',
      icon: 'play',
      target: next,
      line: 'Next stop: Workshop!',
    });
  });

  it('is PLAY AGAIN only when there is not a star left to win anywhere', () => {
    const plan = planMain(
      input({ here: garden(7), onward: null, stars: Array(8).fill(3), advice: null }),
    );
    expect(plan).toMatchObject({ label: '', icon: 'retry', target: garden(7), line: null });
  });

  it('sends a finished world to the stars left in another, saying what they open', () => {
    const workshop = { venueId: 'workshop', gig: 7 };
    const advice: TourAdvice = {
      stop: garden(2),
      venueName: 'Garden',
      best: 1,
      locked: { name: 'Pirate Ship', starsNeeded: 7 },
    };
    const plan = planMain(input({ here: workshop, onward: null, stars: Array(8).fill(3), advice }));
    expect(plan).toMatchObject({
      label: '3',
      icon: 'play',
      target: garden(2),
      line: '7 more stars open the Pirate Ship. 2 to win here.',
      showRetry: true,
    });
  });

  it('never offers PLAY AGAIN on a three-star gig while stars are missing elsewhere', () => {
    const advice: TourAdvice = { stop: garden(5), venueName: 'Garden', best: 2, locked: null };
    const here = { venueId: 'kitchen', gig: 3 };
    const after = planMain(input({ here, onward: null, stars: Array(8).fill(3), advice }));
    expect(after.label).toBe('6');
    expect(after.line).toBe('1 star still to win in the Garden');
    const missed = planMain(
      input({ passed: false, here, onward: null, stars: Array(8).fill(3), advice }),
    );
    expect(missed.label).toBe('6');
  });
});

describe('gig lines', () => {
  it('titles a gig and its finale', () => {
    expect(gigTitle(2)).toBe('Gig 3 of 8');
    expect(gigTitle(7)).toBe('The Grand Concert');
  });

  it('counts the stars left with the right plural', () => {
    expect(starsToWinLine(0)).toBe('3 stars to win');
    expect(starsToWinLine(2)).toBe('1 star to win');
    expect(starsToWinLine(3)).toBe('all 3 stars');
    expect(starsStillLine(4, 1)).toBe('2 stars still to win in gig 5');
  });

  it('names a gig in another world and what its stars open', () => {
    expect(stopLabel('Garden', 2)).toBe('GARDEN · GIG 3');
    expect(opensLine(7, 'Pirate Ship')).toBe('7 more stars open the Pirate Ship');
    expect(opensLine(1, 'Castle')).toBe('1 more star opens the Castle');
    expect(elsewhereLine('Garden', 2, { name: 'Disco', starsNeeded: 1 })).toBe(
      '1 more star opens the Disco. 1 to win here.',
    );
  });
});
