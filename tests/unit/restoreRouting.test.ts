import { beforeEach, describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { RESTORE_ENABLED } from '../../src/restoreFlag';
import {
  RESTORE_SCENE,
  restoreLaunchData,
  restorePlaceFor,
} from '../../src/scenes/restore/restoreRouting';
import {
  currentRestorePlace,
  fullBandOf,
  isPlaceDone,
  musiciansFor,
  newRestoreRun,
  nextRestorePlace,
  placeIndexOf,
} from '../../src/scenes/restore/restoreState';
import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { SaveManager } from '../../src/systems/SaveManager';
import { concertOn, restoreOn, restorePlaceLink } from '../../src/systems/testSave';

const fresh = () => new SaveManager().load();
const starter = GUN_DEFS[0];
if (!starter) throw new Error('no blasters');

describe('the Colour-In Tour flag and its test links', () => {
  it('is the game by default', () => {
    expect(RESTORE_ENABLED).toBe(true);
    expect(restoreOn('', true, true, true)).toBe(true);
    expect(restoreOn('', true, false, true)).toBe(true);
  });

  it('?restore=0 hands the launch to the Concert, exactly as before', () => {
    expect(restoreOn('?restore=0', true, true, true)).toBe(false);
    expect(concertOn('?restore=0', true, true, true)).toBe(true);
  });

  it('?restore=1 turns it on even when the constant is off, only where test links work', () => {
    expect(restoreOn('?restore=1', false, true, true)).toBe(true);
    expect(restoreOn('?restore=1', false, false, true)).toBe(false);
    expect(restoreOn('?restore=0', true, false, true)).toBe(true);
  });

  it('never runs when the Dry Spell is off (?dry=0 still plays the gig game)', () => {
    expect(restoreOn('?dry=0', true, true, true)).toBe(false);
    expect(restoreOn('', true, true, false)).toBe(false);
  });

  it('?restoreplace names a real place, only where test links work', () => {
    expect(restorePlaceLink('?restoreplace=kitchen', true)).toBe('kitchen');
    expect(restorePlaceLink('?restoreplace=nowhere', true)).toBeNull();
    expect(restorePlaceLink('?restoreplace=kitchen', false)).toBeNull();
    expect(restorePlaceLink('', true)).toBeNull();
  });
});

describe('where a launch goes', () => {
  beforeEach(() => localStorage.clear());

  it('a first-ever launch opens the Garden', () => {
    expect(RESTORE_SCENE).toBe('RestoreScene');
    expect(restorePlaceFor(fresh())).toBe('garden');
    expect(restoreLaunchData(fresh()).worldId).toBe('garden');
  });

  it('a later launch opens the first place not done', () => {
    const save = {
      ...fresh(),
      hasPlayed: true,
      concert: { garden: { seats: 5, padlocks: 3 } },
    };
    expect(isPlaceDone(save, 'garden')).toBe(true);
    expect(restorePlaceFor(save)).toBe(MAP_PLACES[1]?.id);
  });

  it('a Show star counts a place as done', () => {
    const save = { ...fresh(), hasPlayed: true, showStars: { garden: 1, kitchen: 2 } };
    expect(currentRestorePlace(save)).toBe(MAP_PLACES[2]?.id);
  });

  it('a test link wins over the save', () => {
    expect(restorePlaceFor(fresh(), 'workshop')).toBe('workshop');
  });

  it('with every place done it stays at the last place', () => {
    const showStars = Object.fromEntries(MAP_PLACES.map((p) => [p.id, 3]));
    const save = { ...fresh(), hasPlayed: true, showStars };
    expect(currentRestorePlace(save)).toBe(MAP_PLACES[MAP_PLACES.length - 1]?.id);
  });
});

describe('the run', () => {
  it('knows each place on the journey and the next one', () => {
    expect(placeIndexOf('garden')).toBe(0);
    expect(placeIndexOf('nowhere')).toBe(0);
    expect(nextRestorePlace('garden')).toBe(MAP_PLACES[1]?.id);
    expect(nextRestorePlace(MAP_PLACES[MAP_PLACES.length - 1]?.id ?? '')).toBeNull();
  });

  it('seats the table of section 3, never above the world full band', () => {
    expect(musiciansFor(0, 99)).toBe(8);
    expect(musiciansFor(1, 99)).toBe(10);
    expect(musiciansFor(30, 99)).toBe(18);
    expect(musiciansFor(8, 12)).toBe(12);
    for (const p of MAP_PLACES) {
      const run = newRestoreRun({ placeId: p.id, firstEver: false, blaster: starter });
      expect(run.musicians).toBeLessThanOrEqual(fullBandOf(p.id));
      expect(run.musicians).toBeGreaterThan(0);
    }
  });

  it('opens with nothing done', () => {
    const run = newRestoreRun({ placeId: 'garden', firstEver: true, blaster: starter });
    expect(run).toMatchObject({ stage: 0, padlocks: 0, leader: 'caged', bus: 'away', live: false });
  });
});
