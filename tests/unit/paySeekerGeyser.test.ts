/**
 * The seeker and the geyser (the `pay` arm, docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5):
 * a seeker's darts each take a creature of their own and turn hard onto it, spares going to the aimed
 * spot; a geyser burrows and, after its delay, its columns stand from the burrow to the top of the
 * field, hitting what stands in them at most once a tick. Also the phase-2 sounds: short, quiet and
 * each its own.
 */

import { describe, expect, it } from 'vitest';

import { recipePeak, recipeSeconds } from '../../src/scenes/carnival/ammo/ammoSounds.data';
import type { AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import type { Bolt, Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { LOCK } from '../../src/scenes/carnival/controls/lock/lockRules';
import { applyLauncher } from '../../src/scenes/carnival/launchers/boltSetup';
import { leadSecondsOf } from '../../src/scenes/carnival/launchers/flight/flightTimeRules';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import { releasePlan } from '../../src/scenes/carnival/launchers/payloads/releaseShots';
import {
  columnMayHit,
  columnShare,
  columnXs,
  inColumn,
} from '../../src/scenes/carnival/launchers/payloads/geyser';
import { GEYSER, SEEKER } from '../../src/scenes/carnival/launchers/payloads/payload2.data';
import { steerBolt } from '../../src/scenes/carnival/launchers/payloads/payFlight';
import { payPlan, type PlanParts } from '../../src/scenes/carnival/launchers/payloads/payPlan';
import { PAY_SOUND } from '../../src/scenes/carnival/launchers/payloads/paySounds.data';
import {
  handDart,
  nextPrey,
  seekAngle,
  seekerAims,
  seekerLocks,
} from '../../src/scenes/carnival/launchers/payloads/seeker';
import { LOB } from '../../src/scenes/carnival/launchers/payloads/payload4.data';

function bolt(over: Partial<Bolt> = {}): Bolt {
  return {
    img: null as unknown as Bolt['img'],
    fixed: false,
    alive: true,
    x: 0,
    y: 600,
    prevX: 0,
    prevY: 600,
    angle: -Math.PI / 2,
    left: 600,
    size: 1,
    pierce: 0,
    ricochets: 0,
    tier: 0,
    perfect: false,
    press: true,
    cageOnly: false,
    exact: false,
    hits: new Set<number>(),
    ...over,
  };
}
const tier = { size: 1, pierce: 0, ricochet: false };
const entry = (id: number, x: number, y: number, fixed = false): AimEntry => ({
  id,
  t: { x, y, r: 34, body: 40, ...(fixed ? { fixed: true } : {}) },
});
const facts = (id: string, rarityRank: number) => ({ id, rarityRank, powerRating: 600 });

describe('the seeker', () => {
  const crowd = [entry(1, 0, 0), entry(2, 300, 0), entry(3, 100, 20), entry(4, -90, 0)];

  it('gives each dart its own creature: the aimed one first, then the nearest to the aimed spot', () => {
    const aims = seekerAims({ x: 0, y: 0 }, crowd[0] ?? null, crowd, 3);
    expect(aims.map((a) => a.id)).toEqual([1, 4, 3]);
    expect(aims[1]).toMatchObject({ x: -90, y: 0 });
  });

  it('sends spare darts to the aimed spot, and never takes a fixture', () => {
    const few = [entry(1, 0, 0), entry(9, 50, 0, true)];
    const aims = seekerAims({ x: 10, y: 5 }, null, few, 4);
    expect(aims.map((a) => a.id)).toEqual([1, null, null, null]);
    expect(aims[3]).toMatchObject({ x: 10, y: 5 });
    expect(seekerAims({ x: 0, y: 0 }, null, crowd, 99)).toHaveLength(SEEKER.maxCount);
  });

  it('brackets every creature a dart will take, the lock-on its first three and the marks the rest', () => {
    const five = [...crowd, entry(5, 0, -95)];
    const aims = seekerAims({ x: 0, y: 0 }, five[0] ?? null, five, 5);
    expect(seekerLocks(aims, five).map((l) => l.id)).toEqual([1, 4, 5, 3, 2]);
    const lp: PlanParts = {
      plan: {
        angle: -Math.PI / 2,
        fixed: false,
        cageOnly: false,
        lock: five[0] ?? null,
        entries: five,
      },
      point: { x: 0, y: 0 },
      rings: [],
      endRadius: 0,
      end: { x: 0, y: 0 },
      locks: [],
    };
    const spec = launcherFor(facts('lasso_looper', 4), true);
    expect(spec.id).toBe('seeker');
    const planned = payPlan(lp, spec, { x: 0, y: 600 });
    expect(planned.darts?.map((d) => d.id)).toEqual([1, 4, 5, 3, 2]);
    expect(planned.locks).toHaveLength(5);
    const marks = planned.marks;
    expect(marks?.kind).toBe('seeker');
    if (marks?.kind === 'seeker') expect(marks.extra).toHaveLength(5 - LOCK.maxSlots);
    // Pulled onto the cage or a fixture, it is one shot at that one thing.
    const single = payPlan({ ...lp, plan: { ...lp.plan, cageOnly: true } }, spec, { x: 0, y: 600 });
    expect(single.darts).toBeUndefined();
  });

  it('throws 3, 4, then 5 darts by stage (never fewer than the triple’s fan), a catalogue count only when higher (before the floor)', () => {
    expect(SEEKER.countByStage).toEqual([3, 4, 5, 5]);
    expect(launcherFor(facts('snake_blaster', 0), true, false).count).toBe(3); // its row says 2
    expect(launcherFor(facts('snake_blaster', 2), true, false).count).toBe(4);
    expect(launcherFor(facts('rocket_ship_soaker', 0), true, false).count).toBe(5); // its row says 5
    const late = launcherFor(facts('rocket_ship_soaker', 6), true, false);
    expect(late.splash).toBeGreaterThan(0);
    expect(launcherFor(facts('snake_blaster', 2), true, false).splash).toBe(0);
  });

  it('lets its darts leave a gap apart, each with its creature, only the first with a throw’s sound', () => {
    const lp = {
      point: { x: 0, y: 0 },
      spread: [0],
      plan: { fixed: false, cageOnly: false },
      darts: seekerAims({ x: 0, y: 0 }, crowd[0] ?? null, crowd, 3),
    };
    const shots = releasePlan(lp, { burst: 1, burstGapMs: 0 }, 1, 1);
    expect(shots.map((s) => s.delayMs)).toEqual([0, SEEKER.gapMs, SEEKER.gapMs * 2]);
    expect(shots.map((s) => s.dart)).toEqual([1, 4, 3]);
    expect(shots.map((s) => !!s.quiet)).toEqual([false, true, true]);
  });

  it('hands each dart its creature: it meets nothing else and may chase it a little past', () => {
    const spec = launcherFor(facts('snake_blaster', 0), true);
    const b = bolt({ left: 400 + 70 });
    handDart(7, () => applyLauncher(b, spec, tier, 1));
    expect(b.seek).toEqual({ id: 7 });
    expect(b.onlyId).toBe(7);
    expect(b.left).toBeCloseTo(400 * SEEKER.chaseMul, 6);
    // A plain shot of the same launcher (the held stream) is a dart for the aimed spot.
    const plain = bolt({ left: 470 });
    applyLauncher(plain, spec, tier, 1);
    expect(plain.seek).toEqual({ id: null });
    expect(plain.onlyId).toBeUndefined();
    expect(plain.left).toBe(470);
  });

  it('turns hard onto its creature, never faster than its turn, the short way round', () => {
    const b = { x: 0, y: 0, angle: 0 };
    expect(seekAngle(b, 0, -100, 0.01)).toBeCloseTo(-SEEKER.turnRadS * 0.01, 9);
    expect(seekAngle(b, 100, 1, 1)).toBeCloseTo(Math.atan2(1, 100), 9);
    expect(seekAngle({ x: 0, y: 0, angle: Math.PI - 0.1 }, -100, 1, 0.01)).toBeGreaterThan(
      Math.PI - 0.1,
    );
  });

  it('steers by its creature while it lives, then takes the nearest one ahead, else flies on plain', () => {
    const b = bolt({ x: 0, y: 100, angle: -Math.PI / 2, seek: { id: 5 }, onlyId: 5 });
    const things: Hittable[] = [{ x: 100, y: 0, r: 34, id: 5, kind: 'target', ref: null }];
    steerBolt(b, things, 1, 0.05);
    expect(b.angle).toBeGreaterThan(-Math.PI / 2);
    // Its creature popped: one ahead and in reach is taken; one behind it, or out of reach, is not.
    const ahead: Hittable = { x: 60, y: -150, r: 34, id: 8, kind: 'target', ref: null };
    const behind: Hittable = { x: 0, y: 300, r: 34, id: 9, kind: 'target', ref: null };
    steerBolt(b, [behind, ahead], 1, 0.05);
    expect(b.seek).toEqual({ id: 8 });
    expect(b.onlyId).toBe(8);
    steerBolt(b, [behind], 1, 0.05);
    expect(b.seek).toEqual({ id: null });
    expect(b.onlyId).toBeUndefined();
    expect(nextPrey({ ...b, left: 100 }, [ahead])).toBeNull();
  });
});

describe('the geyser', () => {
  it('stands one column at the burrow, or three spaced across it, kept on the screen', () => {
    expect(columnXs(300, 1, GEYSER.spacingPx, 0, 1280)).toEqual([300]);
    expect(columnXs(300, 3, 110, 0, 1280)).toEqual([190, 300, 410]);
    const edge = columnXs(20, 3, 110, 0, 414);
    for (const x of edge) {
      expect(x).toBeGreaterThanOrEqual(GEYSER.widthPx / 2);
      expect(x).toBeLessThanOrEqual(414 - GEYSER.widthPx / 2);
    }
  });

  it('rises quickly, stands its time and sinks, nothing before or after', () => {
    const life = 1.2;
    expect(columnShare(0, life)).toBe(0);
    expect(columnShare(GEYSER.riseS / 2, life)).toBeCloseTo(0.5, 6);
    expect(columnShare(0.6, life)).toBe(1);
    expect(columnShare(life - GEYSER.sinkS / 2, life)).toBeCloseTo(0.5, 6);
    expect(columnShare(life, life)).toBe(0);
  });

  it('hits what stands in a column from its foot to its top, at most once a tick', () => {
    expect(inColumn(30, 200, 34, 0, 400, 0)).toBe(true);
    expect(inColumn(0, 430, 34, 0, 400, 0)).toBe(true); // its body reaches above the foot
    expect(inColumn(0, 440, 34, 0, 400, 0)).toBe(false); // wholly below the foot
    expect(inColumn(110, 200, 34, 0, 400, 0)).toBe(false); // beside it
    expect(inColumn(0, 100, 34, 0, 400, 200)).toBe(false); // above a column still rising
    expect(columnMayHit(undefined, 0)).toBe(true);
    expect(columnMayHit(0.1, 0.3)).toBe(false);
    expect(columnMayHit(0.1, 0.1 + GEYSER.tickS)).toBe(true);
  });

  it('grows its columns and their time by stage, a catalogue count of three winning', () => {
    expect(launcherFor(facts('whale_wallop', 0), true, false)).toMatchObject({
      count: 1,
      columnS: 1.2,
    });
    expect(launcherFor(facts('whale_wallop', 2), true, false)).toMatchObject({
      count: 1,
      columnS: 1.6,
    });
    expect(launcherFor(facts('whale_wallop', 6), true, false)).toMatchObject({
      count: 3,
      columnS: 2,
    });
    expect(launcherFor(facts('triceratops_tank', 0), true, false).count).toBe(3);
    // Its burst at the foot is as wide as the wide splash it stands in for.
    const wide = launcherFor(facts('whale_wallop', 2), false);
    expect(wide.id).toBe('wide');
    expect(launcherFor(facts('whale_wallop', 2), true, false).splash).toBe(wide.splash);
  });

  it('burrows: it flies over everything to the spot, and its splash and thump wait for the eruption', () => {
    const spec = launcherFor(facts('whale_wallop', 2), true, false);
    const b = bolt({ left: 500, exact: true });
    applyLauncher(b, spec, { size: 1, pierce: 2, ricochet: true }, 1);
    expect(b.burrow).toEqual({ columns: 1, seconds: 1.6, foot: spec.splash, shake: spec.shake });
    expect(b.splash).toBe(0);
    expect(b.shake).toBe(0);
    // It meets only what is on the spot it was aimed at (a creature, the boss, a bomb), and lands there.
    expect(b.over).toBe(LOB.descentPx);
    expect(b.left).toBe(500);
    expect(b.pierce).toBe(0);
    expect(b.ricochets).toBe(0);
  });

  it('is led for the moment its column rises', () => {
    const spec = launcherFor(facts('whale_wallop', 2), true);
    const lead = leadSecondsOf(spec);
    const sticky = leadSecondsOf(launcherFor(facts('chicken_egg_blaster', 2), true));
    // 600 px at its 310 ms flight, then its eruption's delay.
    expect(lead?.(600)).toBeCloseTo(0.31 + GEYSER.delayMs / 1000, 6);
    expect((lead?.(600) ?? 0) - (sticky?.(600) ?? 0)).toBeGreaterThan(0.2);
  });
});

describe('the phase-2 sounds', () => {
  it('keeps each short, quiet and its own', () => {
    const all = Object.values(PAY_SOUND);
    for (const r of all) {
      expect(recipeSeconds(r)).toBeLessThanOrEqual(0.6);
      expect(recipePeak(r)).toBeLessThanOrEqual(0.3);
      for (const v of r) expect(v[0] === 'noise' ? v[5] : v[4]).toBeLessThanOrEqual(0.12);
    }
    expect(new Set(all.map((r) => JSON.stringify(r))).size).toBe(all.length);
  });
});
