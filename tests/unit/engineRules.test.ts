/**
 * The engines under the `eng` arm, and proof that with the arm off every launcher pulls, lets go,
 * kicks and knocks exactly as today.
 */

import { describe, expect, it } from 'vitest';

import { resolveEngArm } from '../../src/systems/btFactors';
import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { ENGINES } from '../../src/scenes/carnival/launchers/engine.data';
import { KNOCK } from '../../src/scenes/carnival/launchers/engineMotion.data';
import {
  engineFeel,
  engineOf,
  knockFor,
  knockMultiple,
  tapKickFor,
  withEngine,
} from '../../src/scenes/carnival/launchers/engineRules';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import { rigSpecFor } from '../../src/scenes/carnival/rig/rigSpec';
import { releaseKick } from '../../src/scenes/carnival/rig/slingFeelRules';
import { RIG_KICK_PX, rigKindFor } from '../../src/scenes/show/rig/rigRules';

const ROWS = LAUNCHER_CATALOG;
const specOf = (id: string, rarity: (typeof ROWS)[number]['rarity']) =>
  launcherFor({ id, rarityRank: RARITY_ORDER.indexOf(rarity), powerRating: 300 });

describe('the eng arm', () => {
  it('is on by default in every build, the plain build included', () => {
    expect(resolveEngArm('', true)).toBe('on');
    expect(resolveEngArm('', false)).toBe('on');
    expect(resolveEngArm('?arm=eng:off', false)).toBe('on');
  });
  it('is a kill switch in a test-link build', () => {
    expect(resolveEngArm('?arm=eng:off', true)).toBe('off');
    expect(resolveEngArm('?arm=eng:on', true)).toBe('on');
  });
  it('with its default forced off behaves as the old off-by-default arm', () => {
    expect(resolveEngArm('', true, false)).toBe('off');
    expect(resolveEngArm('?arm=eng:on', true, false)).toBe('on');
    expect(resolveEngArm('?arm=eng:on', false, false)).toBe('off');
  });
});

describe('with the arm off, every launcher is exactly as today', () => {
  it("pulls with its payload's length and filling time", () => {
    for (const r of ROWS) {
      const spec = specOf(r.id, r.rarity);
      expect(withEngine(spec, false), r.id).toBe(spec);
    }
  });

  it('lets go, charges, kicks on a click and knocks as today', () => {
    for (const r of ROWS) {
      const spec = rigSpecFor(r.id, rigKindFor(r.rarity), true, false);
      expect(spec.engine, r.id).toBeNull();
      for (const ms of [0, 40, 120, 300])
        expect(spec.release(ms, 0.8, 30), r.id).toEqual(releaseKick(ms, 0.8, 30));
      expect(spec.charge(0.9, 500), r.id).toEqual({ rot: 0, back: 0, stretch: 0 });
      expect(spec.tapKickPx, r.id).toBeCloseTo(RIG_KICK_PX * spec.pose.kick);
    }
    expect(knockFor(1, null)).toEqual({ ms: KNOCK.ms, strength: KNOCK.base + KNOCK.perPower });
    expect(tapKickFor('cannon', false, 22)).toBe(22);
  });
});

describe('with the arm on', () => {
  it('pulls by the engine: its length and the time a full pull takes, longer for a bigger machine', () => {
    for (const r of ROWS) {
      const spec = specOf(r.id, r.rarity);
      const got = withEngine(spec, true);
      expect(got.pullScale, r.id).toBe(ENGINES[r.engine].pullScale);
      expect(got.drawMs, r.id).toBeGreaterThanOrEqual(ENGINES[r.engine].drawMs);
      expect(got.speed, r.id).toBe(spec.speed);
      expect(got.burst, r.id).toBe(spec.burst);
    }
    expect(engineFeel('cannon', 6).drawMs).toBeGreaterThan(engineFeel('cannon', 3).drawMs);
  });

  it('knocks the camera by the engine: none at 0, the sling as today, a colossus most, softly', () => {
    expect(knockFor(0.5, 0)).toBeNull();
    expect(knockFor(0.5, 1)).toEqual(knockFor(0.5, null));
    const multiples = [1, 2, 3, 4, 5, 6, 7].map((n) => Math.round(knockMultiple(n) * 100) / 100);
    expect(multiples).toEqual([1, 1.45, 1.9, 2.35, 2.8, 3.25, 3.7]);
    const big = knockFor(1, engineFeel('colossus', 6).camera);
    const small = knockFor(1, engineFeel('crossbow', 2).camera);
    expect(big?.strength).toBeGreaterThan(small?.strength ?? 1);
    expect(big?.ms).toBeGreaterThan(small?.ms ?? 1e9);
    expect(big?.ms).toBeGreaterThan(KNOCK.ms);
  });

  it('never travels past 22 px at 1280 wide, and travels the same on a 2x screen', () => {
    const cap = KNOCK.capPx / KNOCK.refWidth;
    for (let n = 1; n <= 12; n++)
      expect(knockFor(1, n)?.strength ?? 0).toBeLessThanOrEqual(cap + 1e-12);
    expect((knockFor(1, 7)?.strength ?? 0) * KNOCK.refWidth).toBeLessThan(22);
    const one = knockFor(1, 5, 1)?.strength ?? 0;
    expect(knockFor(1, 5, 2)?.strength ?? 0).toBeCloseTo(one / 4);
    // Phaser travels strength x width x zoom, and the camera is zoomed by the render scale.
    expect(((knockFor(1, 5, 2)?.strength ?? 0) * 1280 * 2 * 2) / (one * 1280)).toBeCloseTo(1);
  });

  it("knows every launcher's engine; a launcher it does not know is a pocket sling", () => {
    for (const r of ROWS)
      expect(engineOf(r.id), r.id).toEqual({ engine: r.engine, scale: r.scale });
    expect(engineOf('nobody')).toEqual({ engine: 'sling', scale: 1 });
  });
});
