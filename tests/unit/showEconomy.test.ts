import { describe, expect, it, vi } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { LADDER_PRICES } from '../../src/entities/gun/gunPrices.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { MAP_COINS_SHARE_OF_NEXT } from '../../src/scenes/map/mapCoinRules';
import { chestCoinsFor } from '../../src/scenes/show/chestRules';
import {
  LATER_PRICE_FROM,
  LATER_PRICE_SHARE,
  PRICE_SHARE,
  placeOfRung,
} from '../../src/scenes/show/ladderPricing';
import { attemptPay, attemptTotal } from '../../src/scenes/show/showEconomy';
import { expectedIndex } from '../../src/systems/blasterNeed';
import { formatCount } from '../../src/utils/formatCount';

/** config.ts pulls in Phaser (which needs a canvas); the pay rules only want the two canvas sizes. */
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

/** The most coins a player is meant to hold: seven digits, shown in full. */
const BANK_CAP = 9_999_999;
/** The last rung of the journey; the eight above it are prizes. */
const LAST_JOURNEY_RUNG = expectedIndex(MAP_PLACES.length - 1);

/**
 * The model's assumptions (showEconomy.ts): a middling player keeps two thirds of the band at full
 * speed, holds the groove at x2, wins all three acts of each place once with the blaster the place
 * expects, and opens the chest on first passing it.
 */
function journeyCoins(): number {
  return MAP_PLACES.reduce(
    (sum, _place, index) => sum + attemptTotal(index, expectedIndex(index)) + chestCoinsFor(index),
    0,
  );
}

describe('what a first journey pays a middling player', () => {
  it('plays twenty-five places', () => {
    expect(MAP_PLACES).toHaveLength(25);
  });

  it('keeps a whole first journey, wins and chests with nothing ever spent, under 9,999,999', () => {
    const total = journeyCoins();
    expect(total).toBeGreaterThan(1_000_000);
    expect(total).toBeLessThan(BANK_CAP);
  });

  it('makes a bank at the cap fit the full-digit readout, and no blaster costs more than it', () => {
    expect(formatCount(BANK_CAP)).toBe('9,999,999');
    for (const gun of GUN_LADDER) expect(gun.cost, gun.id).toBeLessThanOrEqual(BANK_CAP);
  });

  it('wins every place with its expected blaster', () => {
    MAP_PLACES.forEach((_place, index) => {
      expect(attemptPay(index, expectedIndex(index)).won, `place ${index}`).toBe(true);
    });
  });

  it('fails the place one rung short of the expected blaster from the fourth place on (the Almost! zone)', () => {
    for (let index = 3; index < MAP_PLACES.length; index++) {
      expect(attemptPay(index, expectedIndex(index) - 1).won, `place ${index}`).toBe(false);
    }
  });

  it('prices every rung from the fourth at the share of one attempt the pricing rule says (the first two a little under one attempt, the rest about twice), within the smoothing', () => {
    for (let rung = 3; rung <= LAST_JOURNEY_RUNG; rung++) {
      const pay = attemptTotal(placeOfRung(rung), rung - 1);
      const share = rung >= LATER_PRICE_FROM ? LATER_PRICE_SHARE : PRICE_SHARE;
      const price = LADDER_PRICES[rung] ?? 0;
      expect(price, `rung ${rung}`).toBeLessThanOrEqual(pay * share * 1.8);
      expect(price, `rung ${rung}`).toBeGreaterThan(pay * share * 0.3);
    }
  });

  it('sizes the chest at about a tenth of a win at the expected blaster', () => {
    for (let index = 0; index < MAP_PLACES.length; index++) {
      const win = attemptTotal(index, expectedIndex(index));
      expect(chestCoinsFor(index) / win).toBeGreaterThan(0.09);
      expect(chestCoinsFor(index) / win).toBeLessThan(0.115);
    }
  });
});

describe('what the coins on the map add', () => {
  /** What one set is worth at a place: 30% of the next blaster the player does not own (the one after the place's expected rung). */
  function setWorth(place: number): number {
    return (LADDER_PRICES[expectedIndex(place) + 1] ?? 0) * MAP_COINS_SHARE_OF_NEXT;
  }

  it('is a third of a blaster a show, about a third of what one attempt pays from the fourth place on', () => {
    for (let place = 3; place < MAP_PLACES.length - 1; place++) {
      const attempt = attemptTotal(place, expectedIndex(place));
      expect(setWorth(place) / attempt, `place ${place}`).toBeLessThan(0.6);
    }
  });

  it('keeps a first journey under the cap even with three shows at every place, each followed by a full set', () => {
    let sets = 0;
    MAP_PLACES.forEach((_place, index) => (sets += 3 * setWorth(index)));
    expect(journeyCoins() + sets).toBeLessThan(BANK_CAP);
  });
});
