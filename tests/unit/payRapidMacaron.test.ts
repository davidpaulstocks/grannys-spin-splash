/**
 * Round 3 behind the `pay` arm (docs/CARNIVAL_LAUNCHERS.md, "The ladder floor", decided by the program
 * lead on 2026-12-24): the rapid walks (its bombs land one after another along a line from the aimed
 * spot on), the cluster grows by its count only, and the last launcher throws its own volley of small
 * clusters. With the arm off every one of them throws as before.
 */

import { describe, expect, it } from 'vitest';

import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import type { Bolt } from '../../src/scenes/carnival/controls/fire.types';
import { applyLauncher } from '../../src/scenes/carnival/launchers/boltSetup';
import { rowOf } from '../../src/scenes/carnival/launchers/catalogRules';
import { launcherPowerAt } from '../../src/scenes/carnival/launchers/launcherDefs';
import { launcherFor, launcherIdFor } from '../../src/scenes/carnival/launchers/launcherRules';
import { clusterHops } from '../../src/scenes/carnival/launchers/payloads/cluster';
import { CLUSTER, VOLLEY } from '../../src/scenes/carnival/launchers/payloads/payload.data';
import { MACARON, RAPID } from '../../src/scenes/carnival/launchers/payloads/payload3.data';
import { payPlan, type PlanParts } from '../../src/scenes/carnival/launchers/payloads/payPlan';
import { popsPerShot } from '../../src/scenes/carnival/launchers/payloads/popRate';
import { walkLandings } from '../../src/scenes/carnival/launchers/payloads/rapidWalk';
import { releasePlan } from '../../src/scenes/carnival/launchers/payloads/releaseShots';
import { hitsWide } from '../../src/scenes/carnival/launchers/payloads/slowWide';
import { PAY_BUILT_PAYLOADS } from '../../src/scenes/carnival/launchers/payloads/payBuilt';

const facts = (id: string, rarityRank?: number) => {
  const r = rowOf(id);
  if (!r) throw new Error(id);
  return {
    id,
    rarityRank: rarityRank ?? RARITY_ORDER.indexOf(r.rarity),
    powerRating: launcherPowerAt(r.order),
  };
};
/** A spec with the arm on before the ladder floor (the payload's own growth). */
const own = (id: string, rank?: number) => launcherFor(facts(id, rank), true, false);
const plan = (
  point: { x: number; y: number },
  over: Partial<PlanParts['plan']> = {},
): PlanParts => ({
  plan: { angle: -Math.PI / 2, fixed: false, cageOnly: false, lock: null, entries: [], ...over },
  point,
  rings: [],
  endRadius: 0,
  end: point,
  locks: [],
});
function bolt(over: Partial<Bolt> = {}): Bolt {
  return {
    img: null as unknown as Bolt['img'],
    fixed: false,
    alive: true,
    x: 640,
    y: 620,
    prevX: 640,
    prevY: 620,
    angle: -Math.PI / 2,
    left: 400,
    size: 1,
    pierce: 0,
    ricochets: 0,
    tier: 0,
    perfect: false,
    press: true,
    cageOnly: false,
    exact: true,
    hits: new Set<number>(),
    ...over,
  };
}
const tier = { size: 1, pierce: 2, ricochet: true };

describe('the rapid that walks', () => {
  it('lands its bombs one after another from the aimed spot on along the throw, a stitch apart', () => {
    const line = walkLandings({ x: 640, y: 620 }, { x: 640, y: 220 }, 4);
    expect(line).toEqual([
      { x: 640, y: 220 },
      { x: 640, y: 220 - RAPID.stepPx },
      { x: 640, y: 220 - RAPID.stepPx * 2 },
      { x: 640, y: 220 - RAPID.stepPx * 3 },
    ]);
    const slant = walkLandings({ x: 0, y: 0 }, { x: 300, y: 400 }, 2);
    expect(slant[1]?.x).toBeCloseTo(300 + RAPID.stepPx * 0.6, 9);
    expect(slant[1]?.y).toBeCloseTo(400 + RAPID.stepPx * 0.8, 9);
  });

  it('plans its line and a dotted preview beyond the ring, one shot at a fixture or the cage', () => {
    const spec = own('dragon_drencher');
    expect(spec.id).toBe('rapid');
    const lp = payPlan(plan({ x: 640, y: 220 }), spec, { x: 640, y: 620 });
    expect(lp.walk).toHaveLength(spec.burst);
    expect(lp.marks).toEqual({ kind: 'walk', points: lp.walk });
    expect(
      payPlan(plan({ x: 640, y: 220 }, { cageOnly: true }), spec, { x: 640, y: 620 }).walk,
    ).toBeUndefined();
    expect(
      payPlan(plan({ x: 640, y: 220 }, { fixed: true }), spec, { x: 640, y: 620 }).walk,
    ).toBeUndefined();
  });

  it('sends each bomb the pull throws to its own landing, a burst gap apart', () => {
    const spec = own('dragon_drencher');
    const walk = walkLandings({ x: 640, y: 620 }, { x: 640, y: 220 }, spec.burst);
    const lp = {
      point: { x: 640, y: 220 },
      spread: [0],
      plan: { fixed: false, cageOnly: false },
      walk,
    };
    const full = releasePlan(lp, spec, 1, 1);
    expect(full.map((s) => [s.x, s.y])).toEqual(walk.map((p) => [p.x, p.y]));
    expect(full.map((s) => s.delayMs)).toEqual(walk.map((_, i) => i * spec.burstGapMs));
    // A light pull throws fewer: the first of the line.
    const light = releasePlan(lp, spec, 0, 1);
    expect(light.length).toBeLessThan(full.length);
    expect(light[0]).toMatchObject({ x: 640, y: 220 });
  });

  it('splashes a little from the second stage, a catalogue count of bombs winning when higher', () => {
    expect(own('bubble_blitz').splash).toBe(0);
    expect(own('stapler_squirter').stage).toBe(1);
    expect(own('stapler_squirter').splash).toBeGreaterThanOrEqual(RAPID.splashPx);
    expect(own('ferris_flinger').burst).toBe(
      Math.min(RAPID.maxBurst, rowOf('ferris_flinger')?.count ?? 0),
    );
    // With the arm off it is today's rapid: one spot, no splash.
    const off = launcherFor(facts('dragon_drencher'), false);
    expect(off.splash).toBe(0);
    expect(off.pay).toBeUndefined();
  });

  it('pops what its line reaches in the model, more than one spot ever did, and needs no slow splash', () => {
    const on = own('dragon_drencher');
    const off = launcherFor(facts('dragon_drencher'), false);
    expect(popsPerShot(off, 'grid')).toBe(1);
    expect(popsPerShot(on, 'grid')).toBeGreaterThan(3);
    const ferris = rowOf('ferris_flinger');
    if (!ferris) throw new Error('ferris');
    expect(hitsWide(ferris, PAY_BUILT_PAYLOADS)).toBe(false);
  });
});

describe('the trimmed cluster', () => {
  it('grows by its count of bomblets only, every splash its own size at every stage', () => {
    const early = own('popcorn_popper');
    const late = own('galaxy_blaster');
    expect([early.count, late.count]).toEqual([5, 10]);
    expect(early.splash).toBe(late.splash);
    expect(early.bomblet).toBe(CLUSTER.bombletSplashPx);
    expect(late.bomblet).toBe(CLUSTER.bombletSplashPx);
    for (const rank of [0, 2, 4, 6]) {
      const s = own('galaxy_blaster', rank);
      expect(s.bomblet, `rank ${rank}`).toBe(CLUSTER.bombletSplashPx);
    }
    expect(own('crown_jewel', 0).count).toBe(6); // its row says 6
  });
});

describe('the Macaron Blaster’s own payload', () => {
  it('is thrown by the last launcher alone, and only with the arm on', () => {
    expect(launcherIdFor('macaron_blaster', true)).toBe('macaron');
    expect(launcherIdFor('rainbow_rocket', true)).toBe('volley');
    const spec = own('macaron_blaster');
    expect(spec).toMatchObject({
      id: 'macaron',
      count: VOLLEY.maxCount,
      bomblets: MACARON.bomblets,
    });
    expect(spec.bomblet).toBe(MACARON.bombletSplashPx);
    expect(launcherFor(facts('macaron_blaster'), false).id).not.toBe('macaron');
  });

  it('gives each macaron its burst of small ones that hop a shorter way, and no tier carries it on', () => {
    const b = bolt();
    applyLauncher(b, own('macaron_blaster'), tier, 1);
    expect(b.cluster).toEqual({
      count: MACARON.bomblets,
      splash: MACARON.bombletSplashPx,
      hop: MACARON.hopShare,
    });
    expect([b.pierce, b.ricochets, b.floorBounce]).toEqual([0, 0, false]);
    const box = { left: -1e4, right: 1e4, top: -1e4, bottom: 1e4 };
    const far = clusterHops(0, 0, 5, 0, box).map((p) => Math.hypot(p.x, p.y));
    const near = clusterHops(0, 0, 5, 0, box, MACARON.hopShare).map((p) => Math.hypot(p.x, p.y));
    near.forEach((d, i) => expect(d).toBeCloseTo((far[i] ?? 0) * MACARON.hopShare, 6));
  });

  it('plans a wide row of macarons kept on the screen', () => {
    const spec = own('macaron_blaster');
    const field = { top: 0, left: 280, right: 1000 };
    const lp = payPlan(plan({ x: 640, y: 200 }), spec, { x: 640, y: 620 }, field);
    const xs = lp.shots?.map((p) => p.x) ?? [];
    expect(xs).toHaveLength(VOLLEY.maxCount);
    expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(MACARON.spacingPx * 8);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(field.left);
      expect(x).toBeLessThanOrEqual(field.right);
    }
    const edge = payPlan(plan({ x: 300, y: 200 }), spec, { x: 640, y: 620 }, field);
    for (const p of edge.shots ?? []) expect(p.x).toBeGreaterThanOrEqual(field.left);
  });

  it('pops more of the standard crowd in one throw than anything else on the ladder', () => {
    const spec = own('macaron_blaster');
    const shot = (popsPerShot(spec, 'row') + popsPerShot(spec, 'grid')) / 2;
    expect(popsPerShot(spec, 'grid')).toBe(25);
    for (const id of ['crown_jewel', 'supernova', 'rocket_ship_soaker', 'omega_soaker']) {
      const s = own(id);
      expect((popsPerShot(s, 'row') + popsPerShot(s, 'grid')) / 2, id).toBeLessThan(shot);
    }
  });
});
