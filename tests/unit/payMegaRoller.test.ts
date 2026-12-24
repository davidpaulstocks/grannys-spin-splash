/**
 * The mega and the roller (the `pay` arm, docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5).
 * The mega: 850 ms in the air, hanging over everything until it comes down on its marker, which
 * tightens to its splash while a shadow grows; a 220 px splash grown by stage (capped at 320 px for the
 * mega only); from stage 2 an aftershock ring 1.35 times as wide 180 ms later. The roller: thrown, it
 * touches nothing until it lands a third of the way; then it rolls to the aimed point and 120 px past at
 * 700 px/s, bowling through everything within 1.8 times its width; a small splash where it stops.
 */

import { describe, expect, it } from 'vitest';

import { BOLT_RADIUS, BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';
import { boltSkips } from '../../src/scenes/carnival/controls/boltFilter';
import type { Bolt, Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { applyLauncher } from '../../src/scenes/carnival/launchers/boltSetup';
import { GROWTH } from '../../src/scenes/carnival/launchers/launcher.data';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import {
  aftershockOf,
  landingOf,
  megaMarker,
} from '../../src/scenes/carnival/launchers/payloads/mega';
import { MEGA, ROLLER } from '../../src/scenes/carnival/launchers/payloads/payload.data';
import { megaRings } from '../../src/scenes/carnival/launchers/payloads/payGrowth';
import { payPlan, type PlanParts } from '../../src/scenes/carnival/launchers/payloads/payPlan';
import {
  inLane,
  rollLane,
  rollTurn,
  rolledPx,
  startRoll,
} from '../../src/scenes/carnival/launchers/payloads/roller';

const tier = { size: 1, pierce: 0, ricochet: false };
const thing: Hittable = { x: 0, y: 0, r: 40, id: 1, kind: 'target', ref: null };

function bolt(over: Partial<Bolt> = {}): Bolt {
  return {
    img: null as unknown as Bolt['img'],
    fixed: false,
    alive: true,
    x: 640,
    y: 900,
    prevX: 640,
    prevY: 900,
    angle: -Math.PI / 2,
    left: 600,
    size: 1.3,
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

function plan(): PlanParts {
  const at = { x: 640, y: 300 };
  return {
    plan: { angle: -Math.PI / 2, fixed: false, cageOnly: false, lock: null, entries: [] },
    point: at,
    rings: [],
    endRadius: 0,
    end: at,
    locks: [],
  };
}

describe('the mega', () => {
  const castle = launcherFor({ id: 'castle_crasher', rarityRank: 2, powerRating: 7000 }, true);
  const robo = launcherFor({ id: 'robo_rex', rarityRank: 5, powerRating: 1e7 }, true);

  it('splashes 220 px grown by stage, capped at 320 px for the mega alone', () => {
    expect(castle.id).toBe('mega');
    expect(castle.splash).toBeGreaterThanOrEqual(220);
    expect(robo.splash).toBe(MEGA.capPx);
    expect(megaRings(10, 3).splash).toBe(MEGA.capPx);
    expect(MEGA.capPx).toBeGreaterThan(GROWTH.radiusCapPx);
    // Every other splash keeps today's cap.
    expect(
      launcherFor({ id: 'black_hole_blaster', rarityRank: 7, powerRating: 4e7 }, true).splash,
    ).toBe(GROWTH.radiusCapPx);
  });

  it('sends an aftershock 1.35 times as wide 180 ms later from stage 2', () => {
    expect(castle.stage).toBe(1);
    expect(castle.aftershock).toBe(0);
    expect(aftershockOf(0)).toBeNull();
    expect(robo.stage).toBeGreaterThanOrEqual(MEGA.aftershockStage);
    expect(robo.aftershock).toBe(Math.round(robo.splash * MEGA.aftershockMul));
    expect(aftershockOf(robo.aftershock ?? 0)).toEqual({ ms: 180, r: robo.aftershock });
  });

  it('tightens its marker to the splash and grows its shadow as it comes down', () => {
    const start = megaMarker(0, 220);
    const end = megaMarker(1, 220);
    expect(start.ring).toBeCloseTo(220 * MEGA.markerStartMul, 6);
    expect(end.ring).toBeCloseTo(220, 6);
    expect(end.shadow).toBeGreaterThan(start.shadow);
    // The target on the spot closes in to its own size as the balloon lands.
    expect(start.centre).toBeCloseTo(MEGA.centreStartMul, 6);
    expect(end.centre).toBeCloseTo(1, 6);
    expect(end.shadowAlpha).toBeGreaterThan(start.shadowAlpha);
    for (let p = 0; p < 1; p += 0.1)
      expect(megaMarker(p + 0.1, 220).ring).toBeLessThanOrEqual(megaMarker(p, 220).ring + 1e-9);
    expect(landingOf(640, 900, -Math.PI / 2, 600)).toEqual({ x: 640, y: 300 });
  });

  it('hangs over everything until its last stretch, and lands on its marker without flying on', () => {
    const b = bolt({ left: 700, pierce: 3, ricochets: 2 });
    applyLauncher(b, castle, { size: 2.3, pierce: 3, ricochet: true }, 1);
    expect(b.mega).toBe(true);
    expect(b.over).toBe(MEGA.descentPx);
    expect(boltSkips(b, thing)).toBe(true);
    b.left = MEGA.descentPx - 1;
    expect(boltSkips(b, thing)).toBe(false);
    // No power tier carries it on through things: it bursts where it lands.
    expect(b.pierce).toBe(0);
    expect(b.ricochets).toBe(0);
    expect((700 / (BOLT_SPEED * (b.speed ?? 0))) * 1000).toBeCloseTo(850, 6);
  });

  it('previews its big ring, breathing, and the aftershock’s', () => {
    const lp = payPlan(plan(), robo, { x: 640, y: 900 });
    expect(lp.marks).toEqual({
      kind: 'mega',
      x: 640,
      y: 300,
      r: robo.splash,
      after: robo.aftershock,
    });
  });
});

describe('the roller', () => {
  const ball = launcherFor({ id: 'bowling_ball_blaster', rarityRank: 1, powerRating: 900 }, true);

  it('flies only to a third of the way, touching nothing, and keeps the rest of its way for the roll', () => {
    const b = bolt({ left: 600 });
    applyLauncher(b, ball, tier, 1);
    expect(b.roll?.air).toBe(true);
    expect(b.left).toBeCloseTo(200, 6);
    expect(b.roll?.rest).toBeCloseTo(400 + ROLLER.pastPx, 6);
    expect(boltSkips(b, thing)).toBe(true);
    // Its splash waits for where it stops; nothing splashes at the touchdown.
    expect(b.splash).toBe(0);
    expect(b.roll?.endSplash).toBe(ball.splash);
  });

  it('rolls on at 700 px/s through everything 1.8 times its width once it touches down', () => {
    const b = bolt({ left: 600 });
    applyLauncher(b, ball, tier, 1);
    startRoll(b);
    expect(b.roll?.air).toBe(false);
    expect(b.left).toBeCloseTo(400 + ROLLER.pastPx, 6);
    expect(BOLT_SPEED * (b.speed ?? 0)).toBeCloseTo(ROLLER.speedPxS, 6);
    expect(b.pierce).toBeGreaterThan(50);
    expect(b.reachMul).toBe(ROLLER.widthMul);
    expect(b.exact).toBe(true);
    expect(boltSkips(b, thing)).toBe(false);
    b.left -= 140;
    expect(rolledPx(b)).toBeCloseTo(140, 6);
    expect(rollTurn(b, 20)).toBeCloseTo((140 * ROLLER.spinPerPx) / 20, 6);
  });

  it('bowls with a small splash from stage 2, as the piercer it stood in for does', () => {
    expect(ball.bowl).toBe(0);
    const anchor = launcherFor({ id: 'anchor_launcher', rarityRank: 4, powerRating: 2e5 }, true);
    expect(anchor.id).toBe('roller');
    expect(anchor.bowl).toBeGreaterThan(0);
    const b = bolt({ left: 600 });
    applyLauncher(b, anchor, tier, 1);
    startRoll(b);
    expect(b.splash).toBe(anchor.bowl);
  });

  it('previews a lane from its touchdown to where it stops, as wide as it bowls', () => {
    const lane = rollLane({ x: 640, y: 900 }, -Math.PI / 2, 600, 1.2);
    expect(lane.from.y).toBeCloseTo(700, 6);
    expect(lane.to.y).toBeCloseTo(300 - ROLLER.pastPx, 6);
    expect(lane.half).toBeCloseTo(BOLT_RADIUS * 1.2 * ROLLER.widthMul, 6);
    expect(inLane(lane, 640 + lane.half + 39, 500, 40)).toBe(true);
    expect(inLane(lane, 640 + lane.half + 41, 500, 40)).toBe(false);
    // Below its touchdown it has not landed yet: nothing there is in its lane.
    expect(inLane(lane, 640, 820, 30)).toBe(false);
    const lp = payPlan(plan(), ball, { x: 640, y: 900 });
    expect(lp.marks?.kind).toBe('roller');
    expect(lp.endRadius).toBe(0);
    expect(lp.rings).toEqual([{ x: 640, y: 300 - ROLLER.pastPx }]);
  });
});
