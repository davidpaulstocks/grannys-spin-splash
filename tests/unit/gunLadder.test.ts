import { existsSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  GUN_ART_READY,
  GUN_DEFS,
  GUN_LADDER,
  GUN_LADDER_DEFS,
  LADDER_BOOST_STEP,
  LADDER_PRICE_STEP,
  LADDER_TOP_COST,
  MAX_GUN_LEVEL,
} from '../../src/entities/gun/gun.data';
import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import { GUN_MECHANICS } from '../../src/entities/gun/gunMechanics.data';
import { THEMED_GUNS } from '../../src/entities/gun/gunThemed.data';
import { powerRatingAt } from '../../src/entities/gun/gunLevels';

const GUNS = 80;
const pairs = GUN_LADDER_DEFS.slice(1).map((g, i) => [GUN_LADDER_DEFS[i] ?? g, g] as const);

describe('the gun ladder', () => {
  it('has eighty guns, in order, with unique ids', () => {
    expect(GUN_LADDER).toHaveLength(GUNS);
    expect(GUN_LADDER.map((g) => g.order)).toEqual(Array.from({ length: GUNS }, (_, i) => i + 1));
    expect(new Set(GUN_LADDER.map((g) => g.id)).size).toBe(GUNS);
  });

  it('never goes down in cost, coin boost or power rating', () => {
    for (const [a, b] of pairs) {
      expect(b.cost, `${b.id} cost`).toBeGreaterThanOrEqual(a.cost);
      expect(b.coinBoost, `${b.id} coinBoost`).toBeGreaterThanOrEqual(a.coinBoost);
      expect(b.powerRating, `${b.id} powerRating`).toBeGreaterThanOrEqual(a.powerRating);
    }
  });

  it('never goes down in fill power x streams or in tank / drain', () => {
    for (const [a, b] of pairs) {
      expect(b.power * b.streams, `${b.id} power x streams`).toBeGreaterThanOrEqual(
        a.power * a.streams,
      );
      expect(b.tank / b.drain, `${b.id} tank / drain`).toBeGreaterThanOrEqual(a.tank / a.drain);
    }
  });

  it('keeps every tank lasting a whole gig of continuous fire', () => {
    for (const g of GUN_LADDER_DEFS) {
      const seconds = (g.tank / g.drain) * (g.interval / 1000);
      expect(seconds, g.id).toBeGreaterThanOrEqual(30);
    }
  });

  it('grows the guns past MEGA CANNON by the price, boost and rating rule', () => {
    const mega = GUN_LADDER.find((g) => g.id === 'mega_cannon');
    if (!mega) throw new Error('no mega cannon');
    const mythic = GUN_LADDER.filter((g) => g.order > mega.order);
    expect(mythic.slice(0, 13).map((g) => g.id)).toEqual([
      'volcano_blaster',
      'unicorn_sparkler',
      'kraken_cannon',
      'star_pony',
      'robo_rex',
      'phoenix_fury',
      'snake_blaster',
      'chicken_egg_blaster',
      'pineapple_blaster',
      'peacock_blaster',
      'hover_suck_blaster',
      'crystal_blaster',
      'stretch_blue_blaster',
    ]);
    expect(mythic.slice(13, -1).map((g) => g.id)).toEqual(THEMED_GUNS.map((g) => g.id));
    expect(mythic).toHaveLength(62);
    let price = mega.cost;
    let boost = mega.coinBoost;
    let previous = mega;
    mythic.forEach((g) => {
      price *= LADDER_PRICE_STEP;
      boost *= LADDER_BOOST_STEP;
      // Prices are rounded to two figures, so a step of about 1.5% can sit up to 5% off the chain.
      expect(g.cost / price, g.id).toBeGreaterThan(0.95);
      expect(g.cost / price, g.id).toBeLessThan(1.05);
      expect(g.coinBoost / boost, g.id).toBeGreaterThan(0.99);
      expect(g.coinBoost / boost, g.id).toBeLessThan(1.01);
      expect(g.powerRating / previous.powerRating, g.id).toBeGreaterThan(1.1);
      expect(g.powerRating / previous.powerRating, g.id).toBeLessThan(1.3);
      previous = g;
    });
    expect(GUN_LADDER.find((g) => g.id === 'volcano_blaster')?.cost).toBe(2000000);
  });

  it('takes the last blaster to exactly the top price, with price and boost on the same step', () => {
    const mega = GUN_LADDER.find((g) => g.id === 'mega_cannon');
    const last = GUN_LADDER[GUN_LADDER.length - 1];
    expect(LADDER_BOOST_STEP).toBe(LADDER_PRICE_STEP);
    expect(LADDER_PRICE_STEP).toBeGreaterThan(1);
    expect(LADDER_PRICE_STEP).toBeLessThan(1.05);
    expect(last?.cost).toBe(LADDER_TOP_COST);
    expect(last?.cost).toBe(5_000_000);
    expect(last?.coinBoost).toBeCloseTo(
      (mega?.coinBoost ?? 0) * (LADDER_TOP_COST / (mega?.cost ?? 1)),
      0,
    );
    // Two significant figures, except the round numbers below a million.
    for (const g of GUN_LADDER.filter((x) => x.order > (mega?.order ?? 0))) {
      expect(Number(g.cost.toPrecision(2)), g.id).toBe(g.cost);
    }
  });

  it('keeps the Macaron Blaster last, alone in its rarity, with the highest price, boost and power', () => {
    const last = GUN_LADDER[GUN_LADDER.length - 1];
    expect(last?.id).toBe('macaron_blaster');
    expect(GUN_LADDER.filter((g) => g.rarity === 'ultimate').map((g) => g.id)).toEqual([
      'macaron_blaster',
    ]);
    for (const g of GUN_LADDER.slice(0, -1)) {
      expect(g.cost).toBeLessThan(last?.cost ?? 0);
      expect(g.coinBoost).toBeLessThan(last?.coinBoost ?? 0);
      expect(g.powerRating).toBeLessThan(last?.powerRating ?? 0);
    }
  });

  it('tops each of the three new rarities with its prize gun, and prices no blaster past five million', () => {
    const top = (rarity: string): string | undefined =>
      GUN_LADDER.filter((g) => g.rarity === rarity).pop()?.id;
    expect(top('cosmic')).toBe('supernova');
    expect(top('titan')).toBe('omega_soaker');
    expect(GUN_LADDER.filter((g) => g.rarity === 'fabled')).toHaveLength(12);
    for (const g of GUN_LADDER) expect(g.cost, g.id).toBeLessThanOrEqual(5_000_000);
  });

  it('keeps the old ids and the prices the owner decided', () => {
    const cost = (id: string): number | undefined => GUN_LADDER.find((g) => g.id === id)?.cost;
    expect(cost('hydro_blaster')).toBe(80000);
    expect(cost('inferno')).toBe(330000);
    expect(cost('mega_cannon')).toBe(2000000);
    expect(GUN_LADDER.filter((g) => g.cost === 0).map((g) => g.id)).toEqual([
      'pistol',
      'hose',
      'shark_soaker',
    ]);
  });

  it('gives every gun mechanics, a growing picture size and a rarity in ladder order', () => {
    for (const [a, b] of pairs) {
      expect(RARITY_ORDER.indexOf(b.rarity)).toBeGreaterThanOrEqual(RARITY_ORDER.indexOf(a.rarity));
      expect(b.showScale).toBeGreaterThan(a.showScale);
      expect(b.handScale).toBeGreaterThan(a.handScale);
    }
    for (const g of GUN_LADDER) {
      expect(GUN_MECHANICS[g.id]?.projectile, g.id).toBeTypeOf('string');
    }
    expect(GUN_LADDER_DEFS[0]?.showScale).toBe(1);
  });

  it('grows the displayed power rating 8% per upgrade level', () => {
    const pistol = GUN_LADDER_DEFS.find((g) => g.id === 'pistol');
    if (!pistol) throw new Error('no pistol');
    expect(powerRatingAt(pistol, 1)).toBe(100);
    expect(powerRatingAt(pistol, 2)).toBe(108);
    expect(powerRatingAt(pistol, MAX_GUN_LEVEL)).toBe(132);
  });

  it('only includes painted guns in the game, and each has its picture and nozzle', () => {
    expect(GUN_DEFS.map((g) => g.id)).toEqual(
      GUN_LADDER.map((g) => g.id).filter((id) => GUN_ART_READY.includes(id)),
    );
    for (const id of GUN_ART_READY) {
      expect(existsSync(`public/sprites/guns/${id}/0.webp`), id).toBe(true);
      expect(existsSync(`public/sprites/guns/${id}/anchor.json`), id).toBe(true);
    }
  });
});
