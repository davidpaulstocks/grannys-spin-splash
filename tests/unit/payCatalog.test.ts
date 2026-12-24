/**
 * The `pay` arm and the catalogue (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.6): off by
 * default and only a test link turns it on; with it on, a launcher whose catalogue payload is a volley,
 * cluster, roller or mega throws it, and every payload still to come keeps its fallback.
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
  PAY_BUILT_PAYLOADS,
  PAY_PAYLOADS,
  builtFor,
} from '../../src/scenes/carnival/launchers/payloads/payBuilt';
import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';

describe('the pay arm', () => {
  it('is off unless a test link forces it on', () => {
    expect(resolvePayArm('', true)).toBe('off');
    expect(resolvePayArm('?verb=carnival', true)).toBe('off');
    expect(resolvePayArm('?verb=carnival&arm=pay:on', true)).toBe('on');
    expect(resolvePayArm('?arm=juice:off,pay:on', true)).toBe('on');
    // A plain build never reads the address.
    expect(resolvePayArm('?verb=carnival&arm=pay:on', false)).toBe('off');
  });
});

describe('the catalogue switches the four payloads on behind the arm', () => {
  it('with the arm off throws exactly what it did before', () => {
    expect(builtFor(false)).toBe(BUILT_PAYLOADS);
    for (const r of LAUNCHER_CATALOG) {
      expect(LAUNCHER_BY_GUN[r.id], r.id).toBe(builtPayloadOf(r.id));
      expect(launcherIdFor(r.id), r.id).toBe(builtPayloadOf(r.id));
      expect(launcherFor({ id: r.id, rarityRank: 0, powerRating: 200 }).pay).toBeUndefined();
    }
    expect(new Set(Object.values(LAUNCHER_BY_GUN)).size).toBe(8);
  });

  it('with the arm on a volley, cluster, roller or mega launcher throws its own', () => {
    expect(PAY_BUILT_PAYLOADS).toEqual([...BUILT_PAYLOADS, ...PAY_PAYLOADS]);
    for (const r of LAUNCHER_CATALOG) {
      const own = (PAY_PAYLOADS as readonly string[]).includes(r.payload);
      const want = own ? r.payload : builtPayloadOf(r.id);
      expect(LAUNCHER_BY_GUN_PAY[r.id], r.id).toBe(want);
      expect(launcherIdFor(r.id, true), r.id).toBe(want);
      expect(ARCHETYPES[want as LauncherId], r.id).toBeDefined();
    }
    expect(launcherIdFor('snowball_slinger', true)).toBe('volley');
    expect(launcherIdFor('popcorn_popper', true)).toBe('cluster');
    expect(launcherIdFor('bowling_ball_blaster', true)).toBe('roller');
    expect(launcherIdFor('castle_crasher', true)).toBe('mega');
    expect(new Set(Object.values(LAUNCHER_BY_GUN_PAY)).size).toBe(12);
  });

  it('keeps the payloads still to come on their fallbacks either way', () => {
    expect(launcherIdFor('triceratops_tank', true)).toBe('wide'); // geyser
    expect(launcherIdFor('banana_blaster', true)).toBe('bouncer'); // boomerang
    expect(launcherIdFor('snake_blaster', true)).toBe('triple'); // seeker
    expect(launcherIdFor('chicken_egg_blaster', true)).toBe('puddle'); // sticky
    expect(launcherIdFor('surf_soaker', true)).toBe('wide'); // wave
    expect(launcherIdFor('star_pony', true)).toBe('bouncer'); // pinball
    expect(launcherIdFor('pistol', true)).toBe('bomb');
  });

  it('marks every spec the arm grows, so its bombs fly by time', () => {
    const on = launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 }, true);
    expect(on.pay).toBe(true);
    expect(on.id).toBe('bomb');
  });
});
