import { describe, expect, it, vi } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { buyOffers } from '../../src/scenes/concert/buyOffers';
import { CONCERT_ECONOMY } from '../../src/scenes/concert/concertEconomy';
import { helperIntervalFor, helpersNow } from '../../src/scenes/concert/concertHelpers';
import { nextPlaceId, seatsFor } from '../../src/scenes/concert/concertRules';
import { concertPlaceFor } from '../../src/scenes/concert/concertRouting';
import {
  addSeat,
  breakPadlock,
  isComplete,
  levelUpHelpers,
  placeState,
} from '../../src/scenes/concert/concertState';
import { fullBandMoment } from '../../src/scenes/concert/padlockRules';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

const GARDEN = MAP_PLACES[0]?.id ?? '';
const KITCHEN = MAP_PLACES[1]?.id ?? '';

/** Seats a band up to its next padlock's size, paying real prices, then breaks it as a full band would. */
function playToPadlock(save: SaveData, id: string): { save: SaveData; moment: string } {
  let s = save;
  const total = seatsFor(id);
  for (;;) {
    const { seats, padlocks } = placeState(s, id);
    const moment = fullBandMoment(total, seats, padlocks);
    if (moment !== 'frenzy') return { save: breakPadlock(s, id), moment };
    const price = buyOffers(s, id, seats, total, CONCERT_ECONOMY).seat;
    expect(price).not.toBeNull();
    expect(price ?? 0).toBeGreaterThan(0);
    s = addSeat(s, id);
  }
}

describe('a first launch through the Garden, the bus and the Kitchen', () => {
  it('opens in the Garden, breaks three padlocks, frees the leader who helps at once, and rides on', () => {
    let save = { hasPlayed: false, unlockedGuns: [], concert: {} } as unknown as SaveData;
    expect(concertPlaceFor(save)).toBe(GARDEN);
    expect(placeState(save, GARDEN)).toEqual({ seats: 1, padlocks: 0 });
    expect(helpersNow(save)).toBe(0);

    const moments: string[] = [];
    for (let n = 0; n < 3; n++) {
      const r = playToPadlock(save, GARDEN);
      save = r.save;
      moments.push(r.moment);
      expect(placeState(save, GARDEN).padlocks).toBe(n + 1);
    }
    expect(moments).toEqual(['padlock', 'padlock', 'climax']);
    expect(isComplete(save, GARDEN)).toBe(true);
    expect(placeState(save, GARDEN).seats).toBe(seatsFor(GARDEN));
    // The freed leader helps immediately, with no help from Journey.
    expect(helpersNow(save)).toBe(1);

    // The bus carries the player to the Kitchen, which opens fresh with one musician.
    expect(nextPlaceId(GARDEN)).toBe(KITCHEN);
    expect(concertPlaceFor({ ...save, hasPlayed: true })).toBe(KITCHEN);
    expect(placeState(save, KITCHEN)).toEqual({ seats: 3, padlocks: 0 });
    expect(helpersNow(save)).toBe(1);

    const first = playToPadlock(save, KITCHEN);
    expect(first.moment).toBe('padlock');
    expect(placeState(first.save, KITCHEN).padlocks).toBe(1);
    expect(isComplete(first.save, KITCHEN)).toBe(false);
  });

  it('buying a helper level changes the throw interval at once', () => {
    let save = { concert: {}, concertHelperLevel: 0 } as unknown as SaveData;
    const before = helperIntervalFor(save);
    save = levelUpHelpers(save);
    expect(helperIntervalFor(save)).toBeLessThan(before);
  });
});
