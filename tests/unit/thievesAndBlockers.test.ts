import { describe, expect, it } from 'vitest';

import { pickCluster, type ClusterCandidate } from '../../src/entities/visitor/blockerCluster';
import { stealPerTick } from '../../src/entities/visitor/theft';
import { BLOCKER, THIEF } from '../../src/entities/visitor/visitorTuning.data';
import type { WorldDef } from '../../src/entities/world/world.types';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { GUN_LADDER, RETIRED_GUN_IDS } from '../../src/entities/gun/gun.data';
import { FIRST_PASS_GUNS, GIGS_PER_VENUE, gigFor } from '../../src/entities/world/gigs.data';
import { UPRIGHT_TARGET_SCALE, starTargets } from '../../src/entities/world/starTargets';

const GARDEN: WorldDef = WORLD_DEFS.find((w) => w.id === 'garden') ?? WORLD_DEFS[0];

/** A 4 x 3 wall of instruments 100 px apart, radius 40, the given ones spinning. */
function wall(spinning: readonly number[]): ClusterCandidate[] {
  return Array.from({ length: 12 }, (_, i) => ({
    x: 100 + (i % 4) * 100,
    y: 100 + Math.floor(i / 4) * 100,
    r: 40,
    spinning: spinning.includes(i),
  }));
}

describe('stealPerTick', () => {
  it('is 0.6% of the third star target, rounded', () => {
    expect(stealPerTick(6600)).toBe(40);
    expect(stealPerTick(3840)).toBe(23);
  });

  it('never drops below the floor', () => {
    expect(stealPerTick(100)).toBe(THIEF.minPerTick);
    expect(stealPerTick(0)).toBe(THIEF.minPerTick);
  });
});

describe('pickCluster', () => {
  it('covers two or three instruments', () => {
    for (let seed = 0; seed < 50; seed++) {
      const r = Math.sin(seed * 12.9898) * 0.5 + 0.5;
      const cluster = pickCluster(wall([5]), () => r);
      expect(cluster?.members.length).toBeGreaterThanOrEqual(BLOCKER.clusterSize.min);
      expect(cluster?.members.length).toBeLessThanOrEqual(BLOCKER.clusterSize.max);
    }
  });

  it('is seeded on a spinning instrument when one is', () => {
    const candidates = wall([7]);
    for (const r of [0, 0.3, 0.99]) {
      expect(pickCluster(candidates, () => r)?.members[0]).toBe(candidates[7]);
    }
  });

  it('holds every member whole in its circle', () => {
    const cluster = pickCluster(wall([5]), () => 0.5);
    if (!cluster) throw new Error('no cluster');
    for (const m of cluster.members) {
      expect(Math.hypot(m.x - cluster.x, m.y - cluster.y) + m.r).toBeLessThanOrEqual(
        cluster.radius + 1e-9,
      );
    }
  });

  it('never hides more than half of a small band', () => {
    for (const r of [0, 0.4, 0.99]) {
      expect(pickCluster(wall([0]).slice(0, 3), () => r)?.members).toHaveLength(1);
      expect(pickCluster(wall([0]).slice(0, 4), () => r)?.members).toHaveLength(2);
    }
  });

  it('covers a lone instrument and nothing when there is none', () => {
    expect(pickCluster(wall([]).slice(0, 1), () => 0)?.members).toHaveLength(1);
    expect(pickCluster([], () => 0)).toBeNull();
  });
});

describe('star targets', () => {
  it('put two stars at half of three, for every gig of every venue', () => {
    for (const world of WORLD_DEFS) {
      for (let i = 0; i < GIGS_PER_VENUE; i++) {
        const [, two, three] = starTargets(gigFor(world, i));
        expect(two / three).toBeCloseTo(0.5, 1);
      }
    }
  });

  it('put one star at 0.8 / 6 of three, or lower where the first star is eased', () => {
    for (const world of WORLD_DEFS) {
      const [one, , three] = starTargets(gigFor(world, 3));
      expect(one / three).toBeLessThanOrEqual(0.8 / 6 + 0.005);
      // The gentlest first star (the Workshop and the Kitchen) is 0.35 of the usual share.
      expect(one / three).toBeGreaterThan(0.3 * (0.8 / 6));
    }
  });

  it('are eased by the same share on a phone held upright, for every star of every gig', () => {
    for (const world of WORLD_DEFS) {
      for (let i = 0; i < GIGS_PER_VENUE; i++) {
        const gig = gigFor(world, i);
        const sideways = starTargets(gig, false);
        const upright = starTargets(gig, true);
        sideways.forEach((target, star) => {
          // Both are rounded to the nearest ten coins, so they can differ by up to that.
          expect(
            Math.abs((upright[star] ?? 0) - target * UPRIGHT_TARGET_SCALE),
          ).toBeLessThanOrEqual(10);
        });
      }
    }
  });

  it('rise through every gig of a venue', () => {
    for (let i = 0; i < GIGS_PER_VENUE; i++) {
      const [a, b, c] = starTargets(gigFor(GARDEN, i));
      expect(a).toBeLessThan(b);
      expect(b).toBeLessThan(c);
    }
  });

  it('track the coin boost of the gun the first pass is expected to hold', () => {
    // Garden gig 6 and gig 5 differ in band and gun: dividing each by its par and gun leaves
    // only the (small) gig scale between them. (The first four gigs carry the newcomer's ease.)
    const perGun = (index: number): number => {
      const gig = gigFor(GARDEN, index);
      const par = gig.band * 4 * gig.seconds * 2;
      const boost =
        GUN_LADDER.find((g) => g.id === FIRST_PASS_GUNS.garden?.[index])?.coinBoost ?? 0;
      return starTargets(gig)[2] / (par * boost);
    };
    expect(perGun(5) / perGun(4)).toBeGreaterThan(0.8);
    expect(perGun(5) / perGun(4)).toBeLessThan(1.2);
  });

  it('list a real gun for every gig of every venue, never going back down the ladder', () => {
    for (const world of WORLD_DEFS) {
      const guns = FIRST_PASS_GUNS[world.id] ?? [];
      expect(guns).toHaveLength(GIGS_PER_VENUE);
      const order = guns.map((id) => GUN_LADDER.findIndex((g) => g.id === id));
      // The Drip Pistol left the ladder (2026-12-09) but the old gig game still names it: it reads as x1.
      const known = guns.every((id, at) => (order[at] ?? -1) >= 0 || RETIRED_GUN_IDS.includes(id));
      expect(known).toBe(true);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    }
  });

  it('ask more of each later venue, where the expected gun pays more', () => {
    const third = (id: string): number => {
      const world = WORLD_DEFS.find((w) => w.id === id) ?? GARDEN;
      return starTargets(gigFor(world, 0))[2] / (gigFor(world, 0).band * gigFor(world, 0).seconds);
    };
    expect(third('workshop')).toBeGreaterThan(third('garden'));
    expect(third('kitchen')).toBeGreaterThan(third('workshop'));
    expect(third('funfair')).toBeGreaterThan(third('kitchen'));
    expect(third('disco')).toBeGreaterThan(third('funfair'));
  });
});

describe('blocker hits', () => {
  it('start at 28 and grow by two per gig', () => {
    expect(BLOCKER.baseHits + BLOCKER.hitsPerGigIndex * 0).toBe(28);
    expect(BLOCKER.baseHits + BLOCKER.hitsPerGigIndex * 7).toBe(42);
  });
});
