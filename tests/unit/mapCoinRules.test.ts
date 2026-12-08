import { describe, expect, it, vi } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  coinAnchors,
  coinCountFor,
  coinValueFor,
  MAP_COIN_PLACES,
  MAP_COINS_MAX,
  MAP_COINS_SHARE_OF_NEXT,
  mintCoinSet,
  newSetDue,
  nextBlasterPrice,
  passedIds,
  takeCoin,
  tidy,
} from '../../src/scenes/map/mapCoinRules';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

function save(over: Partial<SaveData> = {}): SaveData {
  return {
    vault: 0,
    unlockedGuns: GUN_DEFS.filter((g) => g.cost === 0).map((g) => g.id),
    showStars: {},
    openedPlaces: [],
    mapCoins: { serial: 0, count: 0, value: 0, taken: [] },
    ...over,
  } as unknown as SaveData;
}

/** A save that has passed the first `n` places (three stars each). */
function passed(n: number, over: Partial<SaveData> = {}): SaveData {
  const stars = Object.fromEntries(MAP_PLACES.slice(0, n).map((p) => [p.id, 3]));
  return save({ showStars: stars, ...over });
}

describe('which places have map coins', () => {
  it('none before a place is passed', () => {
    expect(coinAnchors(passedIds(save()))).toEqual([]);
    expect(coinCountFor([])).toBe(0);
  });

  it('the last four passed places, in journey order', () => {
    const anchors = coinAnchors(passedIds(passed(9)));
    expect(anchors).toHaveLength(MAP_COIN_PLACES);
    expect(anchors).toEqual(MAP_PLACES.slice(5, 9).map((p) => p.id));
  });

  it('at most eight coins on the map', () => {
    expect(coinCountFor(coinAnchors(passedIds(passed(20))))).toBe(MAP_COINS_MAX);
    expect(coinCountFor(['a'])).toBe(2);
  });
});

describe('what the coins are worth', () => {
  it('rounds to two significant figures, never below one', () => {
    expect(tidy(437)).toBe(440);
    expect(tidy(1234)).toBe(1200);
    expect(tidy(7)).toBe(7);
    expect(tidy(0.2)).toBe(1);
  });

  it('a full set is about 30% of the next blaster, split evenly', () => {
    const next = nextBlasterPrice(passed(9));
    expect(next).not.toBeNull();
    const set = mintCoinSet(passed(9), 999_999);
    const total = set.count * set.value;
    expect(total / (next as number)).toBeGreaterThan(MAP_COINS_SHARE_OF_NEXT * 0.93);
    expect(total / (next as number)).toBeLessThan(MAP_COINS_SHARE_OF_NEXT * 1.07);
  });

  it("with every blaster owned, 30% of the last place's show pay", () => {
    const all = GUN_DEFS.map((g) => g.id);
    const s = passed(25, { unlockedGuns: all });
    expect(nextBlasterPrice(s)).toBeNull();
    expect(coinValueFor(100_000, 8)).toBe(tidy((100_000 * MAP_COINS_SHARE_OF_NEXT) / 8));
    const set = mintCoinSet(s, 100_000);
    expect(set.value).toBe(coinValueFor(100_000, set.count));
  });
});

describe('minting and taking', () => {
  it('mints nothing before a place is passed, and a new serial after every show', () => {
    const none = mintCoinSet(save(), 1000);
    expect(none.count).toBe(0);
    expect(none.serial).toBe(1);
    const a = mintCoinSet(passed(5), 1000);
    const b = mintCoinSet(passed(5, { mapCoins: a }), 1000);
    expect(b.serial).toBe(a.serial + 1);
    expect(b.taken).toEqual([]);
  });

  it('a new set is due after a show, never on reopening the map', () => {
    expect(newSetDue('show-ended')).toBe(true);
    expect(newSetDue('map-opened')).toBe(false);
  });

  it('taking a coin is remembered once', () => {
    const set = takeCoin(takeCoin(mintCoinSet(passed(5), 1000), 2), 2);
    expect(set.taken).toEqual([2]);
  });
});
