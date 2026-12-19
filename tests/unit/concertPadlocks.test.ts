import { describe, expect, it, vi } from 'vitest';

import { BUS_BREAK_FROM_RIDE } from '../../src/scenes/concert/bus.data';
import { busBreakDue, busPlan } from '../../src/scenes/concert/busRules';
import { seatsFor } from '../../src/scenes/concert/concertRules';
import { breakPadlock } from '../../src/scenes/concert/concertState';
import {
  CLIMAX_BOW_MS,
  CLIMAX_MAX_MS,
  CLIMAX_SKIP_MS,
} from '../../src/scenes/concert/padlock.data';
import { HIT_STOP_MS } from '../../src/scenes/show/climax/climax.data';
import {
  bandCentre,
  climaxSkippable,
  climaxTimedOut,
  frenzyOwedMs,
  fullBandMoment,
  padlockPoint,
  padlockWaiting,
} from '../../src/scenes/concert/padlockRules';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { actBucket } from '../../src/systems/funnel';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

/** A save with the first `n` places of the journey complete. */
function freed(n: number): SaveData {
  localStorage.clear();
  let save: SaveData = new SaveManager().load();
  for (const place of MAP_PLACES.slice(0, n)) {
    for (let i = 0; i < 3; i++) save = breakPadlock(save, place.id);
  }
  return save;
}

describe('what a full band sets off', () => {
  const garden = seatsFor('garden'); // 5 seats: with no place id the shares are the usual half and three quarters, so padlocks at 3, 4 and 5

  it('is only a Frenzy below the milestone', () => {
    expect(fullBandMoment(garden, 2, 0)).toBe('frenzy');
    expect(fullBandMoment(garden, 3, 1)).toBe('frenzy');
    expect(fullBandMoment(garden, 4, 2)).toBe('frenzy');
  });

  it('breaks the first two padlocks at their sizes and makes the third the climax', () => {
    expect(fullBandMoment(garden, 3, 0)).toBe('padlock');
    expect(fullBandMoment(garden, 4, 1)).toBe('padlock');
    expect(fullBandMoment(garden, 5, 2)).toBe('climax');
  });

  it('breaks one padlock at a time even when the band is far past the mark', () => {
    expect(fullBandMoment(garden, 5, 0)).toBe('padlock');
    expect(fullBandMoment(garden, 5, 1)).toBe('padlock');
  });

  it('is only a Frenzy once every padlock is broken', () => {
    expect(fullBandMoment(garden, 5, 3)).toBe('frenzy');
  });
});

describe('a padlock waiting for the whole band', () => {
  it('waits from its milestone size until it is broken', () => {
    expect(padlockWaiting(8, 3, 0)).toBe(false);
    expect(padlockWaiting(8, 4, 0)).toBe(true);
    expect(padlockWaiting(8, 5, 1)).toBe(false);
    expect(padlockWaiting(8, 8, 2)).toBe(true);
    expect(padlockWaiting(8, 8, 3)).toBe(false);
  });
});

describe('padlock geometry and the skip', () => {
  it('hangs the three padlocks left to right across the cage, above its foot', () => {
    const cage = { x: 400, footY: 600, cageWidth: 150, cageHeight: 190 };
    const xs = [0, 1, 2].map((n) => padlockPoint(cage, n).x);
    expect(xs[0]).toBeLessThan(xs[1] ?? 0);
    expect(xs[1]).toBeCloseTo(400);
    expect(xs[2]).toBeGreaterThan(400);
    expect(padlockPoint(cage, 1).y).toBeLessThan(600);
  });

  it('finds the middle of the band, or the fallback with nobody on stage', () => {
    expect(
      bandCentre(
        [
          { x: 0, y: 0 },
          { x: 100, y: 50 },
        ],
        { x: 9, y: 9 },
      ),
    ).toEqual({ x: 50, y: 25 });
    expect(bandCentre([], { x: 9, y: 9 })).toEqual({ x: 9, y: 9 });
  });

  it('ends the climax by itself by 2.0 s, so the climax plus its bow is under 3.5 s, even with two hit-stops', () => {
    expect(climaxTimedOut(CLIMAX_MAX_MS - 1, false)).toBe(false);
    expect(climaxTimedOut(CLIMAX_MAX_MS, false)).toBe(true);
    expect(climaxTimedOut(CLIMAX_MAX_MS, true)).toBe(false);
    expect(CLIMAX_MAX_MS + CLIMAX_BOW_MS + 2 * HIT_STOP_MS).toBeLessThanOrEqual(3500);
  });

  it('pays the same Frenzy total whenever the climax is skipped: what ran plus what is owed is the whole', () => {
    const frenzyMs = 2500;
    for (let at = 0; at <= 3000; at += 100) {
      const ran = Math.min(at, frenzyMs);
      expect(ran + frenzyOwedMs(at, frenzyMs)).toBe(frenzyMs);
    }
  });

  it('lets a press skip the climax from 0.8 s, once', () => {
    expect(CLIMAX_SKIP_MS).toBe(800);
    expect(climaxSkippable(CLIMAX_SKIP_MS - 1, false)).toBe(false);
    expect(climaxSkippable(CLIMAX_SKIP_MS, false)).toBe(true);
    expect(climaxSkippable(CLIMAX_SKIP_MS * 3, true)).toBe(false);
  });

  it('reports padlocks under the place bucket and a number from 1 to 3', () => {
    expect(actBucket('garden', 1)).toBe('garden-1');
    expect(actBucket('disco', 3)).toBe('later-3');
  });
});

describe('the tour bus', () => {
  it('asks for a commercial break from the second ride of a session', () => {
    expect(busBreakDue(1)).toBe(false);
    expect(busBreakDue(BUS_BREAK_FROM_RIDE)).toBe(true);
    expect(busBreakDue(5)).toBe(true);
  });

  it("puts the place's treasure chest on the road until it has been opened", () => {
    expect(busPlan(freed(1), 'garden')).toEqual({ chest: true });
    expect(busPlan({ ...freed(1), chestsOpened: ['garden'] }, 'garden')).toEqual({ chest: false });
    expect(busPlan({ ...freed(1), chestsOpened: ['garden'] }, 'kitchen')).toEqual({ chest: true });
  });
});
