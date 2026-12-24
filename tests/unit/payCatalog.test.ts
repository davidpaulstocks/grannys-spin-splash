/**
 * The `pay` arm and the catalogue (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.6): off by
 * default and only a test link turns it on; with it on, a launcher whose catalogue payload is a volley,
 * cluster, roller or mega (phase 1) or a seeker, geyser, sticky or boomerang (phase 2) throws it, and
 * every payload still to come keeps its fallback.
 */

import { describe, expect, it } from 'vitest';

import { resolvePayArm } from '../../src/systems/btFactors';
import {
  BUILT_PAYLOADS,
  LAUNCHER_CATALOG,
  builtPayloadOf,
} from '../../src/scenes/carnival/launchers/catalogRules';
import {
  ARCHETYPES,
  LAUNCHER_BY_GUN,
  LAUNCHER_BY_GUN_PAY,
} from '../../src/scenes/carnival/launchers/launcher.data';
import { launcherFor, launcherIdFor } from '../../src/scenes/carnival/launchers/launcherRules';
import {
  LAST_LAUNCHER_PAYLOAD,
  PAY_BUILT_PAYLOADS,
  PAY_PAYLOADS,
  builtFor,
} from '../../src/scenes/carnival/launchers/payloads/payBuilt';
import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';

describe('the pay arm', () => {
  it('is on by default in every build, the plain build included', () => {
    expect(resolvePayArm('', true)).toBe('on');
    expect(resolvePayArm('?verb=carnival', true)).toBe('on');
    expect(resolvePayArm('', false)).toBe('on');
    // A plain build never reads the address, so it cannot be switched off there.
    expect(resolvePayArm('?verb=carnival&arm=pay:off', false)).toBe('on');
  });
  it('is a kill switch in a test-link build', () => {
    expect(resolvePayArm('?verb=carnival&arm=pay:off', true)).toBe('off');
    expect(resolvePayArm('?arm=juice:off,pay:off', true)).toBe('off');
    expect(resolvePayArm('?verb=carnival&arm=pay:on', true)).toBe('on');
  });
  it('with its default forced off behaves as the old off-by-default arm', () => {
    expect(resolvePayArm('', true, false)).toBe('off');
    expect(resolvePayArm('?verb=carnival&arm=pay:on', true, false)).toBe('on');
    expect(resolvePayArm('?verb=carnival&arm=pay:on', false, false)).toBe('off');
  });
});

describe('the catalogue switches the fourteen payloads on behind the arm', () => {
  it('with the arm off throws exactly what it did before', () => {
    expect(builtFor(false)).toBe(BUILT_PAYLOADS);
    for (const r of LAUNCHER_CATALOG) {
      expect(LAUNCHER_BY_GUN[r.id], r.id).toBe(builtPayloadOf(r.id));
      expect(launcherIdFor(r.id), r.id).toBe(builtPayloadOf(r.id));
      expect(launcherFor({ id: r.id, rarityRank: 0, powerRating: 200 }).pay).toBeUndefined();
    }
    expect(new Set(Object.values(LAUNCHER_BY_GUN)).size).toBe(8);
  });

  it('with the arm on a launcher of any of the fourteen throws its own, the last launcher the last’s own', () => {
    expect(PAY_BUILT_PAYLOADS).toEqual([...BUILT_PAYLOADS, ...PAY_PAYLOADS]);
    const last = LAUNCHER_CATALOG[LAUNCHER_CATALOG.length - 1]?.id;
    expect(last).toBe('macaron_blaster');
    for (const r of LAUNCHER_CATALOG) {
      const own = (PAY_PAYLOADS as readonly string[]).includes(r.payload);
      const want = r.id === last ? LAST_LAUNCHER_PAYLOAD : own ? r.payload : builtPayloadOf(r.id);
      expect(LAUNCHER_BY_GUN_PAY[r.id], r.id).toBe(want);
      expect(launcherIdFor(r.id, true), r.id).toBe(want);
      expect(ARCHETYPES[want as LauncherId], r.id).toBeDefined();
    }
    expect(launcherIdFor('snowball_slinger', true)).toBe('volley');
    expect(launcherIdFor('popcorn_popper', true)).toBe('cluster');
    expect(launcherIdFor('bowling_ball_blaster', true)).toBe('roller');
    expect(launcherIdFor('castle_crasher', true)).toBe('mega');
    expect(launcherIdFor('triceratops_tank', true)).toBe('geyser');
    expect(launcherIdFor('banana_blaster', true)).toBe('boomerang');
    expect(launcherIdFor('snake_blaster', true)).toBe('seeker');
    expect(launcherIdFor('chicken_egg_blaster', true)).toBe('sticky');
    expect(launcherIdFor('macaron_blaster', true)).toBe('macaron');
    expect(launcherIdFor('macaron_blaster')).toBe('triple'); // its volley's fallback, with the arm off
    expect(launcherIdFor('oasis_soaker', true)).toBe('rain');
    expect(launcherIdFor('star_pony', true)).toBe('pinball');
    expect(launcherIdFor('surf_soaker', true)).toBe('wave');
    expect(launcherIdFor('saucer_spinner', true)).toBe('bola');
    expect(launcherIdFor('blizzard_blaster', true)).toBe('freeze');
    expect(launcherIdFor('turbo_tornado', true)).toBe('vortex');
    expect(new Set(Object.values(LAUNCHER_BY_GUN_PAY)).size).toBe(23);
  });

  it('keeps phase 2 on its fallbacks with the arm off', () => {
    expect(launcherIdFor('triceratops_tank')).toBe('wide'); // geyser
    expect(launcherIdFor('banana_blaster')).toBe('bouncer'); // boomerang
    expect(launcherIdFor('snake_blaster')).toBe('triple'); // seeker
    expect(launcherIdFor('chicken_egg_blaster')).toBe('puddle'); // sticky
  });

  it('keeps phase 3 on its fallbacks with the arm off, and a retired blaster on the bomb', () => {
    expect(launcherIdFor('oasis_soaker')).toBe('puddle'); // rain
    expect(launcherIdFor('star_pony')).toBe('bouncer'); // pinball
    expect(launcherIdFor('surf_soaker')).toBe('wide'); // wave
    expect(launcherIdFor('saucer_spinner')).toBe('piercer'); // bola
    expect(launcherIdFor('blizzard_blaster')).toBe('puddle'); // freeze
    expect(launcherIdFor('turbo_tornado')).toBe('wide'); // vortex
    expect(launcherIdFor('pistol', true)).toBe('bomb');
  });

  it('marks every spec the arm grows, so its bombs fly by time', () => {
    const on = launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 }, true);
    expect(on.pay).toBe(true);
    expect(on.id).toBe('bomb');
  });
});
