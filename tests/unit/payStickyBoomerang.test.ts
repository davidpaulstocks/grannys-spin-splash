/**
 * The sticky blob and the boomerang (the `pay` arm, docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md
 * section 3.5): a blob rides what it lands on and catches what touches its reach; a boomerang flies a D
 * on its back through the aimed spot and home in its time, flown by the one flight every bolt has.
 * Also what a landing on nothing shows (no near-miss glint for a payload at work) and the round-1
 * rule that a bolt flying on through things never holds the world.
 */

import { describe, expect, it } from 'vitest';

import { BOLT_OVERSHOOT, BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';
import { LOB } from '../../src/scenes/carnival/launchers/payloads/payload4.data';
import type { Bolt } from '../../src/scenes/carnival/controls/fire.types';
import { hitFreezeMs, placeOf } from '../../src/scenes/carnival/impact/hitFreezeRules';
import { applyLauncher } from '../../src/scenes/carnival/launchers/boltSetup';
import { flightSecondsFor } from '../../src/scenes/carnival/launchers/flight/flightTimeRules';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import {
  followLoop,
  loopBudget,
  loopPoint,
  makeLoop,
} from '../../src/scenes/carnival/launchers/payloads/boomerang';
import { BOOMERANG, STICKY } from '../../src/scenes/carnival/launchers/payloads/payload2.data';
import {
  landOnNothing,
  landsWithEffect,
  steerBolt,
} from '../../src/scenes/carnival/launchers/payloads/payFlight';
import { payProgress, payTurn } from '../../src/scenes/carnival/launchers/payloads/payLook';
import { payPlan, type PlanParts } from '../../src/scenes/carnival/launchers/payloads/payPlan';
import {
  blobPulse,
  newlyCaught,
  rideOn,
  touches,
} from '../../src/scenes/carnival/launchers/payloads/sticky';
import type { WaterFx } from '../../src/scenes/carnival/water/WaterFx';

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
    left: 500,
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
const tier = { size: 1, pierce: 0, ricochet: false };
const facts = (id: string, rarityRank: number) => ({ id, rarityRank, powerRating: 600 });
const plan = (point: { x: number; y: number }): PlanParts => ({
  plan: { angle: -Math.PI / 2, fixed: false, cageOnly: false, lock: null, entries: [] },
  point,
  rings: [],
  endRadius: 120,
  end: point,
  locks: [],
});

describe('the sticky blob', () => {
  const things = [
    { x: 0, y: 0, r: 34, id: 1 },
    { x: 95, y: 0, r: 34, id: 2 },
    { x: 400, y: 0, r: 34, id: 3 },
  ];

  it('rides the creature it lands on, if its body is close enough', () => {
    expect(rideOn(10, 5, things)?.id).toBe(1);
    expect(rideOn(0, 34 + STICKY.rideSlackPx - 1, things)?.id).toBe(1);
    expect(rideOn(250, 0, things)).toBeNull();
  });

  it('catches what touches its reach, nearest first, never one twice nor past its most', () => {
    expect(touches({ x: 104, y: 0, r: 34, id: 9 }, 0, 0, 70)).toBe(true);
    expect(touches({ x: 105, y: 0, r: 34, id: 9 }, 0, 0, 70)).toBe(false);
    expect(newlyCaught(things, 0, 0, 70, new Set())).toEqual([1, 2]);
    expect(newlyCaught(things, 0, 0, 70, new Set([1]))).toEqual([2]);
    const crowd = Array.from({ length: 30 }, (_, i) => ({ x: i, y: 0, r: 34, id: i }));
    expect(newlyCaught(crowd, 0, 0, 70, new Set())).toHaveLength(STICKY.maxCaught);
    expect(newlyCaught(crowd, 0, 0, 70, new Set(crowd.map((c) => c.id)))).toEqual([]);
  });

  it('pulses a little, faster near its pop', () => {
    for (let t = 0; t <= STICKY.stickS; t += 0.05) {
      const p = blobPulse(t, STICKY.stickS);
      expect(p.scale).toBeGreaterThanOrEqual(1);
      expect(p.scale).toBeLessThanOrEqual(1 + STICKY.pulse + 1e-9);
      expect(p.glow).toBeGreaterThanOrEqual(0);
      expect(p.glow).toBeLessThanOrEqual(1);
    }
  });

  it('reaches 70 px grown as a splash is, flies over everything and stops where it lands', () => {
    const early = launcherFor(facts('chicken_egg_blaster', 0), true, false);
    const late = launcherFor(facts('honey_hive_hurler', 6), true, false);
    expect(early.id).toBe('sticky');
    expect(early.catchPx).toBeGreaterThanOrEqual(STICKY.catchPx);
    expect(late.catchPx ?? 0).toBeGreaterThan(early.catchPx ?? 0);
    const b = bolt({ left: 470, exact: false });
    applyLauncher(b, early, { size: 1, pierce: 2, ricochet: true }, 1);
    expect(b.stick).toEqual({ r: early.catchPx, s: STICKY.stickS });
    // Over everything but what is on the spot it was aimed at, and no overshoot past it.
    expect(b.over).toBe(LOB.descentPx);
    expect(b.left).toBe(470 - BOLT_OVERSHOOT);
    expect(b.pierce).toBe(0);
    expect(b.ricochets).toBe(0);
  });

  it('previews a small ring with a dashed rim as wide as it catches', () => {
    const spec = launcherFor(facts('chicken_egg_blaster', 2), true);
    const lp = payPlan(plan({ x: 10, y: 20 }), spec, { x: 0, y: 600 });
    expect(lp.endRadius).toBe(0);
    expect(lp.marks).toEqual({ kind: 'sticky', x: 10, y: 20, r: spec.catchPx });
  });
});

describe('the boomerang', () => {
  const o = { x: 640, y: 620 };
  const at = { x: 640, y: 120 };

  it('flies a loop from Granny through the aimed spot and home, out on one side and back on the other', () => {
    const p = makeLoop(o, at);
    expect(p.wide).toBe(BOOMERANG.maxWidePx); // 250 px out each side would be too wide
    expect(makeLoop(o, { x: 640, y: 420 }).wide).toBe(BOOMERANG.minWidePx); // a short throw stays a loop
    const start = loopPoint(p, 0);
    const apex = loopPoint(p, 0.5);
    const end = loopPoint(p, 1);
    expect(Math.hypot(start.x - o.x, start.y - o.y)).toBeLessThan(1e-6);
    expect(Math.hypot(apex.x - at.x, apex.y - at.y)).toBeLessThan(1e-6);
    expect(Math.hypot(end.x - o.x, end.y - o.y)).toBeLessThan(1e-6);
    // Straight up it goes out on the right and comes back on the left.
    expect(loopPoint(p, 0.25).x - o.x).toBeCloseTo(p.wide, 6);
    expect(loopPoint(p, 0.75).x - o.x).toBeCloseTo(-p.wide, 6);
    // Thrown to the right it goes out on the left: its loop sweeps toward the middle first.
    const right = makeLoop(o, { x: 900, y: 200 });
    const side = loopPoint(right, 0.25);
    const ux = (900 - o.x) / Math.hypot(900 - o.x, 200 - o.y);
    expect(ux).toBeGreaterThan(0);
    expect(side.x).toBeLessThan(o.x + (900 - o.x) / 2);
  });

  it('sweeps flat across the height it is aimed at (the D’s flat side)', () => {
    const p = makeLoop(o, at);
    for (const u of [0.4, 0.45, 0.55, 0.6]) {
      const q = loopPoint(p, u);
      expect(Math.abs(q.y - at.y), `${u}`).toBeLessThan(40);
    }
    expect(Math.abs(loopPoint(p, 0.4).x - at.x)).toBeGreaterThan(p.wide * 0.7);
  });

  it('is home in its time when flown as every bolt is flown, its way left never rising', () => {
    const spec = launcherFor(facts('banana_blaster', 2), true);
    expect(spec.id).toBe('boomerang');
    const b = bolt({ x: o.x, y: o.y, prevX: o.x, prevY: o.y, left: 500 });
    applyLauncher(b, spec, tier, 1);
    expect(b.path).not.toBeNull();
    expect(b.left).toBeCloseTo(loopBudget(b.path ?? { length: 0 }), 6);
    expect(b.pierce).toBeGreaterThanOrEqual(99);
    expect(b.reachMul).toBe(BOOMERANG.reachMul);
    const dt = 1 / 60;
    let home: number | null = null;
    let seenLeft = Infinity;
    let turnedAt = -1;
    b.hits.add(42);
    for (let f = 0; f < 120 && home === null; f++) {
      steerBolt(b, [], 1, dt);
      // Its way left is set again each frame: it may never rise (a rise reads as a bounce).
      expect(b.left, `frame ${f}`).toBeLessThanOrEqual(seenLeft + 1e-6);
      if (turnedAt < 0 && b.hits.size === 0) turnedAt = f;
      const step = Math.min(b.left, BOLT_SPEED * dt * (b.speed ?? 1));
      b.x += Math.cos(b.angle) * step;
      b.y += Math.sin(b.angle) * step;
      b.left -= step;
      seenLeft = b.left;
      if (b.left <= 0.5) home = (f + 1) * dt;
    }
    expect(home).not.toBeNull();
    expect(home ?? 0).toBeCloseTo(BOOMERANG.flightMs / 1000, 1);
    expect(Math.hypot(b.x - o.x, b.y - o.y)).toBeLessThan(1);
    // Past the aimed spot it may meet again what it met on the way out.
    expect(turnedAt).toBeGreaterThan(20);
    expect(turnedAt).toBeLessThan(35);
  });

  it('paces each frame to reach the next point of its loop, and stops still while the world is frozen', () => {
    const p = makeLoop(o, at);
    const s = followLoop(p, o.x, o.y, 1 / 60, 1000);
    const next = loopPoint(p, 1 / 60 / p.s);
    expect(s.speed / 60).toBeCloseTo(Math.hypot(next.x - o.x, next.y - o.y), 6);
    const still = followLoop(p, o.x, o.y, 0, 1000);
    expect(still.speed).toBe(0);
  });

  it('reaches the aimed spot at half its loop’s time however far, the time its lead uses', () => {
    for (const d of [150, 500, 1100]) expect(flightSecondsFor('boomerang', d)).toBe(0.45);
  });

  it('spins flat and comes back toward the eye, for its picture', () => {
    const b = bolt({ path: makeLoop(o, at) });
    const path = b.path;
    if (!path) throw new Error('path');
    path.u = 0.5;
    expect(payProgress(b)).toBeCloseTo(1, 9);
    path.u = 1;
    expect(payProgress(b)).toBeCloseTo(0, 9);
    expect(payTurn(b, 20)).toBeCloseTo(BOOMERANG.spins * Math.PI * 2, 9);
    expect(payProgress(bolt())).toBeNull();
    expect(payTurn(bolt(), 20)).toBeNull();
  });

  it('previews its D as dots from Granny round to Granny', () => {
    const spec = launcherFor(facts('banana_blaster', 2), true);
    const lp = payPlan(plan(at), spec, o);
    expect(lp.endRadius).toBe(0);
    const m = lp.marks;
    expect(m?.kind).toBe('boomerang');
    if (m?.kind === 'boomerang') {
      expect(m.points[0]).toEqual(o);
      expect(m.points.length).toBe(BOOMERANG.pieces + 1);
    }
  });
});

describe('a landing on nothing', () => {
  const water = (): { calls: number; fx: WaterFx } => {
    const box = { calls: 0, fx: null as unknown as WaterFx };
    box.fx = { miss: () => void box.calls++ } as unknown as WaterFx;
    return box;
  };

  it('is a near miss only when no payload is at work there', () => {
    expect(landsWithEffect(bolt())).toBe(false);
    for (const over of [
      { roll: { air: true, rest: 100, endSplash: 55, endShake: 1, bowl: 0 } },
      { mega: true },
      { cluster: { count: 5, splash: 46 } },
      { burrow: { columns: 1, seconds: 1.2, foot: 165, shake: 3 } },
      { stick: { r: 70, s: 1.8 } },
      { path: makeLoop({ x: 0, y: 0 }, { x: 0, y: -300 }) },
      { landSplash: 105 },
    ])
      expect(landsWithEffect(bolt(over)), JSON.stringify(Object.keys(over))).toBe(true);
  });

  it('shows the miss splash and the glint for a plain bolt, the splash alone for a payload, nothing for a boomerang caught', () => {
    const glints: number[] = [];
    const glint = (x: number): void => void glints.push(x);
    const w1 = water();
    landOnNothing(bolt(), 0xffffff, w1.fx, glint);
    expect([w1.calls, glints.length]).toEqual([1, 1]);
    const w2 = water();
    landOnNothing(bolt({ mega: true }), 0xffffff, w2.fx, glint);
    expect([w2.calls, glints.length]).toEqual([1, 1]);
    const w3 = water();
    landOnNothing(bolt({ path: makeLoop({ x: 0, y: 0 }, { x: 0, y: -300 }) }), 0, w3.fx, glint);
    expect([w3.calls, glints.length]).toEqual([0, 1]);
  });
});

describe('a bolt flying on through things never holds the world (round 1, rule by payload)', () => {
  const ask = (b: Pick<Bolt, 'pierce' | 'ricochets'>) =>
    hitFreezeMs({ ms: 110, place: placeOf(b), low: false, sinceLastMs: 1e6, frozenMs: 0 });

  it('takes no hold for a roller’s, a piercer’s or a boomerang’s pops on the way', () => {
    const roller = launcherFor(facts('bowling_ball_blaster', 2), true);
    const piercer = launcherFor(facts('paper_plane_launcher', 2), false);
    const boom = launcherFor(facts('banana_blaster', 2), true);
    expect(piercer.pierce).toBeGreaterThan(0);
    for (const [name, spec] of [
      ['piercer', piercer],
      ['boomerang', boom],
    ] as const) {
      const b = bolt({ x: 640, y: 620, left: 500 });
      applyLauncher(b, spec, tier, 1);
      expect(ask(b), name).toBe(0);
    }
    // A roller bowling (after its touchdown) pierces everything in its lane.
    expect(roller.id).toBe('roller');
    expect(ask({ pierce: 99, ricochets: 0 })).toBe(0);
    // A plain bomb's one hit ends its shot: a big one may hold, briefly.
    expect(ask({ pierce: 0, ricochets: 0 })).toBeGreaterThan(0);
  });
});
