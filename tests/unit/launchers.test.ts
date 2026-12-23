import { describe, expect, it } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import { ammoFor, hasAmmo } from '../../src/scenes/carnival/launchers/ammo.data';
import { CARNIVAL_LADDER } from '../../src/scenes/carnival/launchers/catalogRules';
import { launcherDef } from '../../src/scenes/carnival/launchers/launcherDefs';
import { ARCHETYPES, LAUNCHER_BY_GUN } from '../../src/scenes/carnival/launchers/launcher.data';
import {
  burstCount,
  drawnPower,
  fanLandings,
  fanOffsets,
  hopTarget,
  inRadius,
  launcherFor,
} from '../../src/scenes/carnival/launchers/launcherRules';
import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';

const spec = (id: string) => {
  const g = launcherDef(id);
  if (!g) throw new Error(id);
  return launcherFor({
    id,
    rarityRank: RARITY_ORDER.indexOf(g.rarity),
    powerRating: g.powerRating,
  });
};

describe('launcher table', () => {
  it('every blaster on the ladder maps to a launcher and has ammo', () => {
    for (const g of GUN_LADDER) {
      expect(LAUNCHER_BY_GUN[g.id], g.id).toBeDefined();
      expect(ARCHETYPES[LAUNCHER_BY_GUN[g.id] as LauncherId], g.id).toBeDefined();
      expect(hasAmmo(g.id), g.id).toBe(true);
    }
  });
  it('the table names no blaster that is not on the ladder, in the catalogue or retired', () => {
    const ids = new Set([...GUN_LADDER.map((g) => g.id), ...CARNIVAL_LADDER]);
    for (const id of Object.keys(LAUNCHER_BY_GUN)) {
      expect(ids.has(id) || id === 'pistol' || id === 'hose', id).toBe(true);
    }
  });
  it('uses all eight archetypes', () => {
    expect(new Set(Object.values(LAUNCHER_BY_GUN)).size).toBe(8);
  });
  it('the first twelve of the Carnival ladder use the eight, each different from its neighbour', () => {
    const first = CARNIVAL_LADDER.slice(0, 12).map((id) => LAUNCHER_BY_GUN[id]);
    expect(new Set(first).size).toBe(8);
    first.slice(1).forEach((id, i) => expect(id).not.toBe(first[i]));
    expect(new Set(first.slice(0, 8)).size).toBe(8);
  });
  it('ammo is a kit thing in the blaster colours', () => {
    expect(ammoFor('shark_soaker', 1, 2).thing).toBe('fish');
    expect(ammoFor('goal_getter', 1, 2).thing).toBe('football');
    expect(ammoFor('ghost_gusher', 1, 2).thing).toBe('ghost');
    expect(ammoFor('strike_popper', 1, 2).thing).toBe('pin');
  });
});

describe('archetype rules', () => {
  it('each archetype has its signature', () => {
    expect(ARCHETYPES.lobber.speed).toBeLessThan(ARCHETYPES.bomb.speed);
    expect(ARCHETYPES.lobber.splash).toBeGreaterThan(0);
    expect(ARCHETYPES.triple.fan).toBe(3);
    expect(ARCHETYPES.bouncer.bounces).toBeGreaterThan(0);
    expect(ARCHETYPES.piercer.pierce).toBeGreaterThan(5);
    expect(ARCHETYPES.puddle.puddleS).toBeGreaterThan(1);
    expect(ARCHETYPES.rapid.burst).toBe(3);
    expect(ARCHETYPES.wide.splash).toBeGreaterThan(ARCHETYPES.lobber.splash);
    expect(ARCHETYPES.bomb.pullScale).toBeLessThan(ARCHETYPES.lobber.pullScale);
  });
  it('blasters higher up the ladder launch stronger, not only bigger', () => {
    expect(spec('squirter').fan).toBe(3);
    expect(spec('omega_soaker').fan).toBe(5);
    expect(spec('splashjr').bounces).toBe(1);
    expect(spec('stretch_blue_blaster').bounces).toBeGreaterThan(spec('splashjr').bounces);
    expect(spec('bubble_blitz').burst).toBeLessThan(spec('hot_rod_hose').burst);
    expect(spec('slime_slinger').puddleS).toBeLessThan(spec('ghost_gusher').puddleS);
    expect(spec('hydro_blaster').splash).toBeLessThan(spec('inferno').splash);
    expect(spec('shark_soaker').splash).toBe(0);
    expect(spec('shark_soaker').fan).toBe(1);
  });
  it('splash radius grows with POWER along a family and is capped', () => {
    const wide = CARNIVAL_LADDER.filter((id) => LAUNCHER_BY_GUN[id] === 'wide').map(
      (id) => spec(id).splash,
    );
    wide.slice(1).forEach((r, i) => expect(r).toBeGreaterThanOrEqual(wide[i] as number));
    expect(Math.max(...wide)).toBeLessThanOrEqual(260);
  });
  it('a full draw takes drawMs; a quick pull still fires at once at a lower power', () => {
    const l = ARCHETYPES.lobber;
    expect(drawnPower(1, 0, l)).toBeLessThan(0.5);
    expect(drawnPower(1, l.drawMs, l)).toBe(1);
    expect(drawnPower(0.2, 0, l)).toBe(0.2);
    expect(drawnPower(1, 0, ARCHETYPES.bomb)).toBe(1);
  });
  it('a rapid burst is two to its size by pull power', () => {
    expect(burstCount(ARCHETYPES.rapid, 0)).toBe(2);
    expect(burstCount(ARCHETYPES.rapid, 1)).toBe(3);
    expect(burstCount(ARCHETYPES.bomb, 1)).toBe(1);
  });
});

describe('what the ring shows is where the bombs land', () => {
  it('every bomb of a fan lands on a ring (same distance, its own angle) with no overshoot', () => {
    const origin = { x: 360, y: 1100 };
    const angle = -1.3;
    const dist = 520;
    const offsets = fanOffsets(5, 0.11);
    const rings = fanLandings(origin, angle, dist, offsets);
    offsets.forEach((o, i) => {
      // A bolt fired exact at the plan point flies hypot(point - muzzle) along angle + offset.
      const point = { x: origin.x + Math.cos(angle) * dist, y: origin.y + Math.sin(angle) * dist };
      const left = Math.hypot(point.x - origin.x, point.y - origin.y);
      const land = {
        x: origin.x + Math.cos(angle + o) * left,
        y: origin.y + Math.sin(angle + o) * left,
      };
      expect(land.x).toBeCloseTo((rings[i] as { x: number }).x, 6);
      expect(land.y).toBeCloseTo((rings[i] as { y: number }).y, 6);
      expect(
        Math.hypot(
          (rings[i] as { x: number }).x - origin.x,
          (rings[i] as { y: number }).y - origin.y,
        ),
      ).toBeCloseTo(dist, 6);
    });
  });
  it('an odd fan has a ring on the aim line, an even one is symmetrical about it', () => {
    expect(fanOffsets(3, 0.1)[1]).toBeCloseTo(0);
    const e = fanOffsets(2, 0.1);
    expect((e[0] as number) + (e[1] as number)).toBeCloseTo(0);
  });
});

describe('splash, hop and puddle geometry', () => {
  const spots = [
    { x: 100, y: 100, r: 30, id: 1 },
    { x: 220, y: 100, r: 30, id: 2 },
    { x: 600, y: 100, r: 30, id: 3 },
  ];
  it('splash takes the targets whose edge is inside the radius, nearest first, never one already hit', () => {
    expect(inRadius(spots, 100, 100, 100, new Set()).map((s) => s.id)).toEqual([1, 2]);
    expect(inRadius(spots, 100, 100, 100, new Set([1])).map((s) => s.id)).toEqual([2]);
    expect(inRadius(spots, 100, 100, 20, new Set())).toHaveLength(1);
  });
  it('a bounce hops to the nearest other target in range or nowhere', () => {
    expect(hopTarget(spots, 100, 100, 300, new Set([1]))?.id).toBe(2);
    expect(hopTarget(spots, 100, 100, 50, new Set([1]))).toBeNull();
  });
});
