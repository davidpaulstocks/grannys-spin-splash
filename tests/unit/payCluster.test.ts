/**
 * The cluster (the `pay` arm, docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5): one balloon
 * that bursts where it lands into five bomblets (six, eight, ten; a catalogue row's count wins) hopping
 * 150 to 220 px outward, each a small splash; bomblets never burst again and nothing is paid twice for
 * one creature in one shot.
 */

import { describe, expect, it } from 'vitest';

import { inRadius, type Spot } from '../../src/scenes/carnival/launchers/launcherRules';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import {
  bombletLift,
  clusterHops,
  clusterReach,
  takeCluster,
} from '../../src/scenes/carnival/launchers/payloads/cluster';
import { CLUSTER } from '../../src/scenes/carnival/launchers/payloads/payload.data';
import { countFor } from '../../src/scenes/carnival/launchers/payloads/payGrowth';
import { payPlan, type PlanParts } from '../../src/scenes/carnival/launchers/payloads/payPlan';

const box = { left: 280, right: 1000, top: -349, bottom: 516 };

describe('where the bomblets hop', () => {
  it('spread evenly round the burst, 150 to 220 px out', () => {
    const hops = clusterHops(640, 100, 6, -Math.PI / 2, box);
    expect(hops).toHaveLength(6);
    const angles = hops.map((p) => Math.atan2(p.y - 100, p.x - 640));
    for (const p of hops) {
      const d = Math.hypot(p.x - 640, p.y - 100);
      expect(d).toBeGreaterThanOrEqual(CLUSTER.hopMinPx - 1e-6);
      expect(d).toBeLessThanOrEqual(CLUSTER.hopMaxPx + 1e-6);
    }
    // Evenly round: neighbours a sixth of a turn apart.
    const sorted = angles.map((a) => (a + Math.PI * 2) % (Math.PI * 2)).sort((a, b) => a - b);
    sorted
      .slice(1)
      .forEach((a, i) => expect(a - (sorted[i] ?? NaN)).toBeCloseTo((Math.PI * 2) / 6, 6));
  });

  it('never lands off the screen or in the launcher’s band', () => {
    for (const [x, y] of [
      [290, -340],
      [990, 510],
      [640, 500],
    ] as const)
      for (const p of clusterHops(x, y, 10, 0.3, box)) {
        expect(p.x).toBeGreaterThanOrEqual(box.left + CLUSTER.edgePadPx);
        expect(p.x).toBeLessThanOrEqual(box.right - CLUSTER.edgePadPx);
        expect(p.y).toBeGreaterThanOrEqual(box.top + CLUSTER.edgePadPx);
        expect(p.y).toBeLessThanOrEqual(box.bottom - CLUSTER.edgePadPx);
      }
  });

  it('hops up and comes down where it lands', () => {
    expect(bombletLift(0, 200)).toBe(0);
    expect(bombletLift(1, 200)).toBe(0);
    expect(bombletLift(0.5, 200)).toBeCloseTo(CLUSTER.hopArc * 200, 6);
  });
});

describe('how many, and how big', () => {
  it('bursts into five, six, eight, ten by stage, and the catalogue row’s count wins', () => {
    expect([0, 1, 2, 3].map((s) => countFor(CLUSTER.countByStage, s, undefined, 10))).toEqual([
      5, 6, 8, 10,
    ]);
    // Crown Jewel stands at stage 2 (eight by the rule): its row says six.
    expect(launcherFor({ id: 'crown_jewel', rarityRank: 4, powerRating: 2e5 }, true).count).toBe(6);
    expect(launcherFor({ id: 'galaxy_blaster', rarityRank: 7, powerRating: 3e7 }, true).count).toBe(
      10,
    );
    const pop = launcherFor({ id: 'popcorn_popper', rarityRank: 1, powerRating: 900 }, true);
    expect(pop.id).toBe('cluster');
    expect(pop.count).toBe(5);
    expect(pop.bomblet).toBeGreaterThanOrEqual(CLUSTER.bombletSplashPx);
  });

  it('shows the ring of the balloon and a faint outer ring as far as its bomblets reach', () => {
    const c = launcherFor({ id: 'popcorn_popper', rarityRank: 1, powerRating: 900 }, true);
    const input: PlanParts = {
      plan: { angle: -1.5, fixed: false, cageOnly: false, lock: null, entries: [] },
      point: { x: 640, y: 200 },
      rings: [],
      endRadius: c.splash,
      end: { x: 640, y: 200 },
      locks: [],
    };
    const lp = payPlan(input, c, { x: 640, y: 900 });
    expect(lp.endRadius).toBe(c.splash);
    expect(lp.marks).toEqual({
      kind: 'cluster',
      x: 640,
      y: 200,
      inner: c.splash,
      outer: clusterReach(c.bomblet ?? 0),
    });
    expect(clusterReach(46)).toBe(CLUSTER.hopMaxPx + 46);
  });
});

describe('a burst happens once and pays nothing twice', () => {
  it('takes the cluster off the bolt, so a second landing (a ricochet) bursts nothing', () => {
    const b = { cluster: { count: 6, splash: 46 } };
    expect(takeCluster(b)).toEqual({ count: 6, splash: 46 });
    expect(b.cluster).toBeNull();
    expect(takeCluster(b)).toBeNull();
    expect(takeCluster({ cluster: { count: 0, splash: 46 } })).toBeNull();
  });

  it('shares one record of what was hit across the balloon’s splash and every bomblet', () => {
    // A row of creatures 90 px apart: the balloon lands on the middle one.
    const spots: Spot[] = Array.from({ length: 9 }, (_, i) => ({
      x: 280 + i * 90,
      y: 100,
      r: 36,
      id: i + 1,
    }));
    const hits = new Set<number>();
    const paid: number[] = [];
    const splash = (x: number, y: number, r: number): void => {
      for (const s of inRadius(spots, x, y, r, hits)) {
        hits.add(s.id);
        paid.push(s.id);
      }
    };
    splash(640, 100, 66); // the balloon's own splash
    for (const p of clusterHops(640, 100, 10, 0, box)) splash(p.x, p.y, 46);
    expect(new Set(paid).size).toBe(paid.length);
    expect(paid.length).toBeGreaterThan(3);
  });
});
