import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import {
  BOSS_FROM_PLACE,
  BOSS_SOAK_CAP,
  BOSS_SOAK_S,
  DRY_AFTER_BACK_MS,
  DRY_FROM_PLACE,
  DRY_QUIET_START_MS,
} from '../../src/scenes/restore/restore.data';
import type { CastMember } from '../../src/scenes/restore/restore.types';
import {
  arrivalOk,
  creatureFor,
  creatureSpots,
  onBoss,
  twistPlan,
  visitDelayMs,
  visitTarget,
} from '../../src/scenes/restore/twists/twistPlan';

const PLACES = MAP_PLACES.length;

describe('twistPlan across the journey', () => {
  it('covers 25 places', () => {
    expect(PLACES).toBe(25);
  });

  it('has no Dry-ling and no boss in the Garden, only creatures', () => {
    const p = twistPlan(0);
    expect(p.openingDry).toBe(false);
    expect(p.dryVisitVerses).toEqual([]);
    expect(p.boss).toBe(false);
    expect(p.creatureVerses).toEqual([2, 3]);
  });

  it('starts the Dry-ling at the Kitchen and the boss at the Workshop, for every later place', () => {
    for (let i = 0; i < PLACES; i++) {
      const p = twistPlan(i);
      expect(p.openingDry).toBe(i >= DRY_FROM_PLACE);
      expect(p.boss).toBe(i >= BOSS_FROM_PLACE);
      expect(p.dryVisitVerses).toEqual(i >= DRY_FROM_PLACE ? [1, 2] : []);
    }
  });

  it('never visits in the first verse and at most once a verse', () => {
    for (let i = 0; i < PLACES; i++) {
      const verses = twistPlan(i).dryVisitVerses;
      expect(verses).not.toContain(0);
      expect(new Set(verses).size).toBe(verses.length);
    }
  });

  it('grows the boss soak a place, from 4 s to the cap and never past it', () => {
    expect(twistPlan(BOSS_FROM_PLACE).bossSoakSeconds).toBe(BOSS_SOAK_S);
    let last = 0;
    for (let i = BOSS_FROM_PLACE; i < PLACES; i++) {
      const s = twistPlan(i).bossSoakSeconds;
      expect(s).toBeGreaterThanOrEqual(last);
      expect(s).toBeLessThanOrEqual(BOSS_SOAK_CAP);
      last = s;
    }
    expect(twistPlan(0).bossSoakSeconds).toBe(0);
  });
});

describe('arrival rules', () => {
  it('keeps a return visit out of the quiet start and the gap after a return', () => {
    expect(visitDelayMs(0)).toBe(DRY_QUIET_START_MS);
    expect(visitDelayMs(DRY_QUIET_START_MS)).toBe(DRY_AFTER_BACK_MS);
    expect(visitDelayMs(1e9)).toBe(DRY_AFTER_BACK_MS);
    for (const t of [0, 3000, 12000, 19999]) {
      expect(t + visitDelayMs(t)).toBeGreaterThanOrEqual(DRY_QUIET_START_MS);
    }
  });

  it('never has two Dry-ling-class twists out at once', () => {
    expect(arrivalOk({ dry: false, boss: false })).toBe(true);
    expect(arrivalOk({ dry: true, boss: false })).toBe(false);
    expect(arrivalOk({ dry: false, boss: true })).toBe(false);
  });
});

describe('creatures', () => {
  it('gives the Garden the gnome first, a painted non-treat', () => {
    expect(creatureFor('garden', 0)).toBe('gnome');
    expect(creatureFor('garden', 1)).not.toBeNull();
    expect(creatureFor('garden', 1)).not.toBe('gnome');
  });

  it('never picks a treat and ends in null', () => {
    for (const place of MAP_PLACES) {
      expect(creatureFor(place.id, 99)).toBeNull();
      expect(creatureFor(place.id, 0)).not.toBe('rubber_duck');
    }
  });

  it('stands a second creature inboard of the first, and hops forward and down', () => {
    const edge = { right: 1280, footY: 700 };
    const a = creatureSpots(0, edge, 100);
    const b = creatureSpots(1, edge, 100);
    expect(b.front.x).toBeLessThan(a.front.x);
    expect(a.back.y).toBeLessThan(a.front.y);
    expect(a.front.x + 50).toBeLessThanOrEqual(1280);
  });
});

describe('visit target and boss reach', () => {
  const member = (seat: number, state: CastMember['state'], soak: number): CastMember => ({
    seat,
    size: 'small',
    x: 0,
    y: 0,
    r: 10,
    state,
    soak,
  });

  it('lands on the musician who came back last, else the first back at full', () => {
    const m = [member(0, 'back', 1), member(1, 'faded', 0), member(2, 'back', 1)];
    expect(visitTarget(m, 2)?.seat).toBe(2);
    expect(visitTarget(m, 1)?.seat).toBe(0);
    expect(visitTarget([member(0, 'faded', 0)], 0)).toBeNull();
  });

  it('counts water on the boss or the cage, not elsewhere', () => {
    const cage = { x: 100, y: 500, width: 150, height: 190 };
    const boss = { x: 175, y: 460 };
    expect(onBoss({ x: 175, y: 440 }, boss, 60, cage, 20)).toBe(true);
    expect(onBoss({ x: 200, y: 600 }, boss, 60, cage, 20)).toBe(true);
    expect(onBoss({ x: 700, y: 300 }, boss, 60, cage, 20)).toBe(false);
  });
});
