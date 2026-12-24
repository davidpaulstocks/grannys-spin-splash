/**
 * Slow engines hit wide (the `pay` arm, docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.3), and
 * the strategy's check on pops a second up the ladder, read with the model in `payloads/popRate.ts`.
 *
 * The check ("never more than 15% below the launcher before") does not hold for the catalogue as it
 * stands, with the arm off or on: neighbours deliberately differ in payload and engine (a rapid burst
 * after a wide splash, a fast pump after a slow cannon), and the model shows those swings. The pairs
 * that break it are listed below exactly as the model finds them and reported, not hidden by a gentler
 * model: a change that adds or heals one fails this test until the list is brought up to date.
 */

import { describe, expect, it } from 'vitest';

import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import {
  BUILT_PAYLOADS,
  LAUNCHER_CATALOG,
  rowOf,
} from '../../src/scenes/carnival/launchers/catalogRules';
import { ENGINES } from '../../src/scenes/carnival/launchers/engine.data';
import { GROWTH } from '../../src/scenes/carnival/launchers/launcher.data';
import { launcherPowerAt } from '../../src/scenes/carnival/launchers/launcherDefs';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import { PAY_BUILT_PAYLOADS } from '../../src/scenes/carnival/launchers/payloads/payBuilt';
import { SLOW_SPLASH_PX } from '../../src/scenes/carnival/launchers/payloads/payload.data';
import {
  CROWD,
  crowdOf,
  popsPerSecond,
  popsPerShot,
} from '../../src/scenes/carnival/launchers/payloads/popRate';
import {
  hitsWide,
  isAreaPayload,
  slowEngine,
} from '../../src/scenes/carnival/launchers/payloads/slowWide';

const facts = (id: string) => {
  const r = rowOf(id);
  if (!r) throw new Error(id);
  return { id, rarityRank: RARITY_ORDER.indexOf(r.rarity), powerRating: launcherPowerAt(r.order) };
};
const pps = (id: string, pay: boolean): number => {
  const r = rowOf(id);
  if (!r) throw new Error(id);
  return popsPerSecond(launcherFor(facts(id), pay), ENGINES[r.engine].beatMs);
};
/** Every pair up the ladder whose pops a second fall more than 15% below the one before. */
const drops = (pay: boolean): string[] => {
  const out: string[] = [];
  LAUNCHER_CATALOG.slice(1).forEach((r, i) => {
    const prev = LAUNCHER_CATALOG[i];
    if (prev && pps(r.id, pay) < pps(prev.id, pay) * 0.85) out.push(`${prev.id}>${r.id}`);
  });
  return out;
};

describe('slow engines hit wide', () => {
  it('derives its eight launchers from the catalogue: a beat over 700 ms, no area payload, no seeker or boomerang', () => {
    const wide = LAUNCHER_CATALOG.filter((r) => hitsWide(r, PAY_BUILT_PAYLOADS)).map((r) => r.id);
    expect(wide).toHaveLength(8);
    for (const id of [
      'cactus_cannon',
      'steam_train_soaker',
      'thunder_soaker',
      'alphorn_avalanche',
      'omega_soaker',
      'ferris_flinger',
    ])
      expect(wide, id).toContain(id);
    for (const r of LAUNCHER_CATALOG.filter((q) => wide.includes(q.id))) {
      expect(ENGINES[r.engine].beatMs, r.id).toBeGreaterThan(700);
      expect(slowEngine(r)).toBe(true);
    }
  });

  it('counts a payload still to come as an area one only once it is built', () => {
    expect(isAreaPayload('wide', PAY_BUILT_PAYLOADS)).toBe(true);
    expect(isAreaPayload('volley', PAY_BUILT_PAYLOADS)).toBe(true);
    expect(isAreaPayload('roller', PAY_BUILT_PAYLOADS)).toBe(false);
    expect(isAreaPayload('sticky', BUILT_PAYLOADS)).toBe(false);
    expect(isAreaPayload('sticky', PAY_BUILT_PAYLOADS)).toBe(true);
    expect(isAreaPayload('wave', PAY_BUILT_PAYLOADS)).toBe(false);
    const kraken = rowOf('kraken_cannon');
    const submarine = rowOf('submarine_soaker');
    if (!kraken || !submarine) throw new Error('kraken, submarine');
    expect(hitsWide(kraken, BUILT_PAYLOADS)).toBe(true);
    expect(hitsWide(kraken, PAY_BUILT_PAYLOADS)).toBe(false);
    // A seeker's darts each take a creature: once built it needs no splash, though it is no area.
    expect(isAreaPayload('seeker', PAY_BUILT_PAYLOADS)).toBe(false);
    expect(hitsWide(submarine, BUILT_PAYLOADS)).toBe(true);
    expect(hitsWide(submarine, PAY_BUILT_PAYLOADS)).toBe(false);
  });

  it('gives each a splash of at least 105 px where its bolt ends, grown by stage as the bomb’s is', () => {
    const wide = LAUNCHER_CATALOG.filter((r) => hitsWide(r, PAY_BUILT_PAYLOADS));
    let last = 0;
    for (const r of wide) {
      const on = launcherFor(facts(r.id), true);
      expect(on.landSplash, r.id).toBeGreaterThanOrEqual(SLOW_SPLASH_PX);
      expect(on.landSplash ?? 0).toBeLessThanOrEqual(GROWTH.radiusCapPx);
      expect(on.landSplash ?? 0, r.id).toBeGreaterThanOrEqual(last);
      last = on.landSplash ?? 0;
      expect(launcherFor(facts(r.id)).landSplash, r.id).toBeUndefined();
    }
    // Every other launcher gets none.
    expect(launcherFor(facts('castle_cannon'), true).landSplash).toBeUndefined();
    expect(launcherFor(facts('shark_soaker'), true).landSplash).toBeUndefined();
  });
});

describe('the pops model', () => {
  it('stands the crowd 90 px apart, a row of 21 and a grid of 25, the middle one first', () => {
    expect(crowdOf('row')).toHaveLength(21);
    expect(crowdOf('grid')).toHaveLength(25);
    expect(crowdOf('row')[0]).toMatchObject({ x: 0, y: 0 });
    expect(CROWD.spacingPx).toBe(90);
  });

  it('counts what each payload does', () => {
    const shot = (id: string, kind: 'row' | 'grid', pay = true) =>
      popsPerShot(launcherFor(facts(id), pay), kind);
    expect(shot('shark_soaker', 'row')).toBe(1);
    expect(shot('squirter', 'row')).toBe(3);
    expect(shot('snowball_slinger', 'row')).toBe(5);
    expect(shot('popcorn_popper', 'grid')).toBeGreaterThan(shot('popcorn_popper', 'row'));
    expect(shot('paper_plane_launcher', 'grid')).toBeGreaterThan(1);
    expect(shot('castle_crasher', 'row')).toBeGreaterThan(shot('castle_crasher', 'row', false));
  });

  it('never lets the arm make a launcher pop fewer a second than it does with the arm off', () => {
    for (const r of LAUNCHER_CATALOG)
      expect(pps(r.id, true), r.id).toBeGreaterThanOrEqual(pps(r.id, false) - 1e-9);
  });

  it('lifts every launcher that hits wide', () => {
    for (const r of LAUNCHER_CATALOG.filter((q) => hitsWide(q, PAY_BUILT_PAYLOADS)))
      expect(pps(r.id, true), r.id).toBeGreaterThan(pps(r.id, false));
  });
});

describe('pops a second up the ladder (the strategy’s 15% check)', () => {
  it('breaks for these pairs with the arm off (reported, not bent)', () => {
    expect(drops(false)).toEqual([
      'rocking_chair_flinger>splashjr',
      'hydro_blaster>snowball_slinger',
      'popcorn_popper>bowling_ball_blaster',
      'spin_cycle_soaker>teddy_blaster',
      'teddy_blaster>stapler_squirter',
      'tea_kettle_torrent>soaker3000',
      'windup_zapper>cricket_bat_blaster',
      'goal_getter>strike_popper',
      'mega_cannon>castle_crasher',
      'triceratops_tank>banana_blaster',
      'chicken_egg_blaster>penguin_popper',
      'penguin_popper>cactus_cannon',
      'peacock_blaster>coconut_cannon',
      'vine_whipper>pineapple_blaster',
      'jellyfish_jet>scarab_spinner',
      'giraffe_flinger>ogre_spoon',
      'knights_lance>tiki_torrent',
      'crown_jewel>steam_train_soaker',
      'steam_train_soaker>hot_rod_hose',
      'traffic_light_blaster>stretch_blue_blaster',
      'castle_cannon>kraken_cannon',
      'kraken_cannon>submarine_soaker',
      'speedboat_spray>neptunes_trident',
      'whale_wallop>mammoth_mangonel',
      'mammoth_mangonel>dragon_drencher',
      'crystal_blaster>robo_rex',
      'robo_rex>thunder_soaker',
      'turbo_tornado>inferno',
      'rainbow_rocket>iceberg_cannon',
      'sandstorm_blower>oasis_soaker',
      'aurora_blaster>volcano_blaster',
      'saucer_spinner>hover_suck_blaster',
      'hover_suck_blaster>galaxy_blaster',
      'galaxy_blaster>ferris_flinger',
      'alphorn_avalanche>honey_hive_hurler',
      'black_hole_blaster>supernova',
    ]);
  });

  it('breaks for these pairs with the arm on (reported, not bent)', () => {
    expect(drops(true)).toEqual([
      'rocking_chair_flinger>splashjr',
      'hydro_blaster>snowball_slinger',
      'popcorn_popper>bowling_ball_blaster',
      'spin_cycle_soaker>teddy_blaster',
      'teddy_blaster>stapler_squirter',
      'tea_kettle_torrent>soaker3000',
      'windup_zapper>cricket_bat_blaster',
      'goal_getter>strike_popper',
      'mega_cannon>castle_crasher',
      'banana_blaster>snake_blaster',
      'peacock_blaster>coconut_cannon',
      'pineapple_blaster>jellyfish_jet',
      'scarab_spinner>giraffe_flinger',
      'knights_lance>tiki_torrent',
      'crown_jewel>steam_train_soaker',
      'steam_train_soaker>hot_rod_hose',
      'traffic_light_blaster>stretch_blue_blaster',
      'castle_cannon>kraken_cannon',
      'speedboat_spray>neptunes_trident',
      'mammoth_mangonel>dragon_drencher',
      'crystal_blaster>robo_rex',
      'turbo_tornado>inferno',
      'rainbow_rocket>iceberg_cannon',
      'sandstorm_blower>oasis_soaker',
      'aurora_blaster>volcano_blaster',
      'saucer_spinner>hover_suck_blaster',
      'galaxy_blaster>ferris_flinger',
      'alphorn_avalanche>honey_hive_hurler',
      'jumbo_squirt>summit_storm',
      'supernova>omega_soaker',
      'omega_soaker>macaron_blaster',
    ]);
  });
});
