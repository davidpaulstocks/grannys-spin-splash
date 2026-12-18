import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { ConcertBank, type BankStore } from '../../src/scenes/concert/ConcertBank';
import { TEMP_CONCERT_ECONOMY } from '../../src/scenes/concert/concertEconomy.types';
import {
  ARC_EMPTY,
  ARC_FULL,
  CONCERT_FRENZY_GAP_MS,
  CONCERT_FRENZY_MIN_BAND,
  SAVE_EVERY_MS,
} from '../../src/scenes/concert/concertPlay.data';
import { frenzyDue, roundArc, seatCharges } from '../../src/scenes/concert/concertPlayRules';
import {
  CONCERT_SCENE,
  concertBootScene,
  concertPlaceFor,
  playSceneKey,
  SHOW_SCENE,
} from '../../src/scenes/concert/concertRouting';
import { breakPadlock } from '../../src/scenes/concert/concertState';
import { SaveManager } from '../../src/systems/SaveManager';
import { concertOn } from '../../src/systems/testSave';
import type { SaveData } from '../../src/types/save';

function fresh(): SaveData {
  localStorage.clear();
  return new SaveManager().load();
}

/** A store that keeps the save in memory and counts the writes. */
function fakeStore(vault: number): BankStore & { writes: number; data: SaveData } {
  const store = {
    data: { ...fresh(), vault },
    writes: 0,
    load: (): SaveData => store.data,
    save: (next: SaveData): void => {
      store.data = next;
      store.writes += 1;
    },
  };
  return store;
}

function complete(save: SaveData, id: string): SaveData {
  return breakPadlock(breakPadlock(breakPadlock(save, id), id), id);
}

describe('the Concert flag and its test link', () => {
  it('follows the constant where there are no test links', () => {
    expect(concertOn('?concert=0', true, false, true)).toBe(true);
    expect(concertOn('?concert=1', false, false, true)).toBe(false);
  });

  it('obeys ?concert=1 and ?concert=0 where test links work', () => {
    expect(concertOn('?concert=0', true, true, true)).toBe(false);
    expect(concertOn('?concert=1', false, true, true)).toBe(true);
    expect(concertOn('', true, true, true)).toBe(true);
    expect(concertOn('', false, true, true)).toBe(false);
  });

  it('is never on when the Dry Spell is off (the old gig game)', () => {
    expect(concertOn('?dry=0', true, true, true)).toBe(false);
    expect(concertOn('?concert=1', true, true, false)).toBe(false);
  });
});

describe('where a launch goes', () => {
  it('sends a first launch to the Garden', () => {
    const save = fresh();
    expect(concertPlaceFor(save)).toBe('garden');
    expect(concertBootScene(save)).toEqual({ key: CONCERT_SCENE, worldId: 'garden' });
  });

  it('sends a returning player to the first place not yet complete', () => {
    const save = complete({ ...fresh(), hasPlayed: true }, 'garden');
    expect(concertBootScene(save)).toEqual({ key: CONCERT_SCENE, worldId: MAP_PLACES[1]?.id });
  });

  it('sends a player with every place complete to the map', () => {
    let save: SaveData = { ...fresh(), hasPlayed: true };
    for (const place of MAP_PLACES) save = complete(save, place.id);
    expect(concertBootScene(save)).toEqual({ key: 'MapScene', worldId: null });
  });

  it("makes the map's play button start the Concert only when it is on", () => {
    expect(playSceneKey(true)).toBe(CONCERT_SCENE);
    expect(playSceneKey(false)).toBe(SHOW_SCENE);
  });
});

describe('the bank', () => {
  it('shows the saved coins plus what the band has earned, and writes every two seconds', () => {
    const store = fakeStore(100);
    let earned = 0;
    const bank = new ConcertBank(store, () => earned);
    earned = 40;
    expect(bank.coins).toBe(140);
    bank.tick(SAVE_EVERY_MS - 1);
    expect(store.data.vault).toBe(100);
    bank.tick(1);
    expect(store.data.vault).toBe(140);
    expect(bank.coins).toBe(140);
  });

  it('writes nothing when nothing was earned', () => {
    const store = fakeStore(100);
    const bank = new ConcertBank(store, () => 0);
    bank.tick(SAVE_EVERY_MS * 3);
    expect(store.writes).toBe(0);
  });

  it('shows coins still in the air as not yet landed, and never counts them twice', () => {
    const store = fakeStore(100);
    let earned = 50;
    const bank = new ConcertBank(store, () => earned);
    expect(bank.shown(40)).toBe(140);
    bank.flush();
    expect(bank.shown(40)).toBe(140);
    earned = 60;
    expect(bank.shown(60)).toBe(160);
  });

  it("falls when a thief takes from the band's total, never below nothing", () => {
    const store = fakeStore(5);
    let earned = 30;
    const bank = new ConcertBank(store, () => earned);
    bank.flush();
    earned = 10;
    bank.flush();
    expect(store.data.vault).toBe(15);
    earned = -100;
    bank.flush();
    expect(store.data.vault).toBe(0);
  });

  it('spends only what is there, counting coins not yet saved', () => {
    const store = fakeStore(10);
    const bank = new ConcertBank(store, () => 20);
    expect(bank.spend(31)).toBe(false);
    expect(bank.spend(25)).toBe(true);
    expect(bank.coins).toBe(5);
    expect(store.data.vault).toBe(5);
  });

  it('takes a gift straight into the save', () => {
    const store = fakeStore(10);
    const bank = new ConcertBank(store, () => 0);
    bank.give(500);
    expect(store.data.vault).toBe(510);
    expect(bank.coins).toBe(510);
  });
});

describe('the scene rules', () => {
  it('lets a full band set off a Frenzy only with enough musicians and after the gap', () => {
    expect(frenzyDue(CONCERT_FRENZY_MIN_BAND - 1, 0, -Infinity, false)).toBe(false);
    expect(frenzyDue(CONCERT_FRENZY_MIN_BAND, 0, -Infinity, false)).toBe(true);
    expect(frenzyDue(8, 5000, 0, false)).toBe(false);
    expect(frenzyDue(8, CONCERT_FRENZY_GAP_MS, 0, false)).toBe(true);
    expect(frenzyDue(8, CONCERT_FRENZY_GAP_MS, 0, true)).toBe(false);
  });

  it('opens the room as the band grows', () => {
    expect(roundArc(1, 8)).toBeCloseTo(ARC_EMPTY);
    expect(roundArc(8, 8)).toBeCloseTo(ARC_FULL);
    expect(roundArc(4, 8)).toBeGreaterThan(roundArc(3, 8));
    expect(roundArc(1, 1)).toBeCloseTo(ARC_FULL);
  });

  it('gives the orchestra a charge for every seat, silent for those not yet bought', () => {
    expect(seatCharges([0.6, 1], 4)).toEqual([0.6, 1, 0, 0]);
  });

  it('prices the stand-in economy from the report table and keeps rising past it', () => {
    const price = (seat: number): number => TEMP_CONCERT_ECONOMY.seatPrice('garden', seat);
    expect([2, 3, 8].map(price)).toEqual([25, 65, 550]);
    expect(price(9)).toBeGreaterThan(price(8));
  });
});
