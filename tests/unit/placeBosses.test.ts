import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { bossesOnFor } from '../../src/scenes/carnival/bosses/bossesArm';
import {
  bossDefIdFor,
  bossRowForPlace,
  hpAt,
  journeyIndexOf,
  phasesFor,
} from '../../src/scenes/carnival/bosses/placeBossRules';
import { PLACE_BOSSES } from '../../src/scenes/carnival/bosses/placeBosses.data';
import { phaseIndex } from '../../src/scenes/carnival/bossRules';
import { targetDef } from '../../src/scenes/carnival/targets.data';

describe('a boss for every place', () => {
  it('has one entry for each of the 25 places, in journey order', () => {
    expect(PLACE_BOSSES.map((b) => b.placeId)).toEqual(MAP_PLACES.map((p) => p.id));
    expect(PLACE_BOSSES).toHaveLength(25);
  });
  it('resolves every place to a valid boss row and target def with a picture that exists', () => {
    for (const p of MAP_PLACES) {
      const row = bossRowForPlace(p.id);
      const def = targetDef(row.defId);
      expect(def.boss, p.id).toBe(true);
      expect(def.art.type).toBe('visitor');
      if (def.art.type !== 'visitor') continue;
      expect(
        existsSync(resolve(__dirname, '../../public/sprites/visitors', `${def.art.id}.webp`)),
        `${p.id} ${def.art.id}`,
      ).toBe(true);
      expect(row.phases).toHaveLength(3);
      expect(row.hp).toBeGreaterThan(0);
      expect(row.weak.r).toBeGreaterThan(0.05);
      expect(Math.abs(row.weak.x)).toBeLessThan(0.5);
      expect(Math.abs(row.weak.y)).toBeLessThan(0.5);
      expect(bossDefIdFor(p.id)).toBe(row.defId);
    }
  });
  it('gives every place a distinct boss picture and name', () => {
    expect(new Set(PLACE_BOSSES.map((b) => b.picture)).size).toBe(25);
    expect(new Set(PLACE_BOSSES.map((b) => b.name)).size).toBe(25);
  });
  it('gives the garden, castle, ship and Space Station their own villains', () => {
    expect(bossDefIdFor('garden')).toBe('boss_p_garden');
    expect(bossDefIdFor('castle')).toBe('boss_p_castle');
    expect(bossDefIdFor('ship')).toBe('boss_p_ship');
    expect(bossDefIdFor('space')).toBe('boss_p_space');
  });
  it('shares three phases that begin at 100, 66 and 33 per cent, each with attacks', () => {
    const row = bossRowForPlace('space');
    expect(row.phases.map((p) => p.fromShare)).toEqual([1, 0.66, 0.33]);
    for (const p of row.phases) expect(p.attacks.length).toBeGreaterThan(0);
    expect(phaseIndex(30, 100, row.phases)).toBe(2);
    expect(phaseIndex(100, 100, row.phases)).toBe(0);
  });
  it('grows harder along the journey: more health, bigger volleys, faster missiles', () => {
    for (let i = 1; i < 25; i++) expect(hpAt(i)).toBeGreaterThanOrEqual(hpAt(i - 1));
    expect(hpAt(24)).toBeGreaterThan(hpAt(0));
    const early = phasesFor('bomber', 0)[2]?.attacks[0];
    const late = phasesFor('bomber', 24)[2]?.attacks[0];
    expect(late?.count).toBeGreaterThan(early?.count ?? 99);
    expect(late?.speed).toBeGreaterThan(early?.speed ?? 99);
  });
  it('mixes attacks by archetype so bosses fight differently', () => {
    const lead = (a: Parameters<typeof phasesFor>[0]) => phasesFor(a, 0)[0]?.attacks[0]?.id;
    expect(
      new Set(['bomber', 'sprinkler', 'fanner', 'ringer'].map((a) => lead(a as 'bomber'))).size,
    ).toBeGreaterThan(2);
  });
  it('journeyIndexOf follows the map', () => {
    expect(journeyIndexOf('garden')).toBe(0);
    expect(journeyIndexOf('space')).toBe(24);
    expect(journeyIndexOf('nowhere')).toBe(0);
  });
  it('is on by default and off with ?arm=bosses:off', () => {
    expect(bossesOnFor('?verb=carnival')).toBe(true);
    expect(bossesOnFor('?verb=carnival&arm=bosses:off')).toBe(false);
  });
});
