/**
 * Round 4 behind the `pay` arm (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5): the six
 * phase-3 payloads' pure rules (rain, pinball, wave, bola, freeze, vortex), their bolt traits, growth,
 * previews and pop model, and the two holds a creature reads (frozen, pulled), which stay empty with the
 * arm off.
 */

import { afterEach, describe, expect, it } from 'vitest';

import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import { BOLT_RADIUS, BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';
import type { Bolt, Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { applyLauncher } from '../../src/scenes/carnival/launchers/boltSetup';
import { rowOf } from '../../src/scenes/carnival/launchers/catalogRules';
import { ENGINES } from '../../src/scenes/carnival/launchers/engine.data';
import {
  boltSpeedPx,
  flightSecondsFor,
} from '../../src/scenes/carnival/launchers/flight/flightTimeRules';
import { launcherPowerAt } from '../../src/scenes/carnival/launchers/launcherDefs';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import {
  holdable,
  laterBolt,
  livePlain,
} from '../../src/scenes/carnival/launchers/payloads/areaHit';
import { bolaReachMul, isBig } from '../../src/scenes/carnival/launchers/payloads/bola';
import {
  clearHolds,
  isFrozen,
  pullX,
  pullY,
  setFrozen,
  setPull,
} from '../../src/scenes/carnival/launchers/payloads/creatureHold';
import { freezeTakes, shardTargets } from '../../src/scenes/carnival/launchers/payloads/freeze';
import {
  shatter,
  shatterHooks,
  takeFrozen,
} from '../../src/scenes/carnival/launchers/payloads/freezeShatter';
import { steerBolt, steerPinball } from '../../src/scenes/carnival/launchers/payloads/payFlight';
import { payProgress } from '../../src/scenes/carnival/launchers/payloads/payLook';
import {
  BOLA,
  FREEZE,
  LOB,
  PINBALL,
  RAIN,
  VORTEX,
  WAVE,
} from '../../src/scenes/carnival/launchers/payloads/payload4.data';
import type { PlanParts } from '../../src/scenes/carnival/launchers/payloads/payPlan';
import { isPhase3Mark, payPlan4 } from '../../src/scenes/carnival/launchers/payloads/payPlan4';
import { PAY_SOUND } from '../../src/scenes/carnival/launchers/payloads/paySounds.data';
import {
  bounced,
  nextWall,
  pinballLegs,
  pinballWay,
  wallAhead,
} from '../../src/scenes/carnival/launchers/payloads/pinball';
import { popsPerSecond, popsPerShot } from '../../src/scenes/carnival/launchers/payloads/popRate';
import {
  cloudSpot,
  driftTarget,
  driftToward,
  inRain,
  rainReach,
} from '../../src/scenes/carnival/launchers/payloads/rain';
import { ROLL_PIERCE } from '../../src/scenes/carnival/launchers/payloads/roller';
import {
  inWhirl,
  pullOffset,
  pullShare,
} from '../../src/scenes/carnival/launchers/payloads/vortex';
import { crestMeets, crestsAt, waveDone } from '../../src/scenes/carnival/launchers/payloads/wave';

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
const plan = (point: { x: number; y: number }): PlanParts => ({
  plan: { angle: -Math.PI / 2, fixed: false, cageOnly: false, lock: null, entries: [] },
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
/** A live plain creature as the hittables list holds it. */
const creature = (id: number, x: number, y: number, over: Record<string, unknown> = {}) => ({
  id,
  kind: 'target' as const,
  x,
  y,
  r: 34,
  ref: { state: 'live', isBoss: false, def: { kind: 'plain', gold: 10 }, ...over },
});
const box = { left: 0, right: 1000, top: 0, bottom: 600 };

afterEach(() => clearHolds());

describe('the rain', () => {
  it('parks its cloud above the aimed spot, never above the field', () => {
    expect(cloudSpot({ x: 300, y: 500 }, 80)).toEqual({ x: 300, y: 500 - RAIN.cloudLiftPx });
    expect(cloudSpot({ x: 300, y: 150 }, 80)).toEqual({ x: 300, y: 80 });
  });

  it('rains on what stands in its column, from its cloud to just below the spot', () => {
    expect(inRain(360, 300, 34, 300, 100, 540, 120)).toBe(true); // edge within the column
    expect(inRain(400, 300, 34, 300, 100, 540, 120)).toBe(false);
    expect(inRain(300, 40, 34, 300, 100, 540, 120)).toBe(false); // above its cloud
    expect(inRain(300, 600, 34, 300, 100, 540, 120)).toBe(false); // below its reach
  });

  it('drifts toward the nearest creature not yet rained on, never past it', () => {
    expect(driftToward(300, 500, 1)).toBe(300 + RAIN.driftPxS);
    expect(driftToward(300, 310, 1)).toBe(310);
    const things = [
      { id: 1, x: 340, y: 300 },
      { id: 2, x: 200, y: 300 },
      { id: 3, x: 310, y: 900 }, // below its reach
    ];
    expect(driftTarget(things, 300, 100, 540, new Set())).toBe(340);
    expect(driftTarget(things, 300, 100, 540, new Set([1]))).toBe(200);
    expect(driftTarget(things, 300, 100, 540, new Set([1, 2]))).toBeNull();
  });

  it('keeps its column at every stage, rains 3 s, and its rain falls from the cloud', () => {
    const s = own('oasis_soaker');
    expect(s.id).toBe('rain');
    expect(s.areaPx).toBe(RAIN.widthPx);
    expect(s.columnS).toBe(RAIN.seconds);
    expect(rainReach(100, 400, 0)).toBe(100);
    expect(rainReach(100, 400, 0.25)).toBe(100 + RAIN.fallPxS * 0.25);
    expect(rainReach(100, 400, 3)).toBe(400);
  });
});

describe('the pinball', () => {
  it('meets a side, the top or the bottom next, and mirrors off a side or the top', () => {
    expect(nextWall(500, 300, 0, box)).toEqual({ d: 1000 - PINBALL.padPx - 500, kind: 'side' });
    expect(nextWall(500, 300, -Math.PI / 2, box).kind).toBe('top');
    const side = bounced(-Math.PI / 4, true); // up and right, off a side: up and left
    expect([Math.cos(side), Math.sin(side)]).toEqual([
      expect.closeTo(-Math.SQRT1_2, 9),
      expect.closeTo(-Math.SQRT1_2, 9),
    ]);
    expect(bounced(-Math.PI / 4, false)).toBeCloseTo(Math.PI / 4, 9);
    expect(wallAhead(990, 300, 0, 10, box)).toBe('side');
    expect(wallAhead(500, 10, -Math.PI / 2, 10, box)).toBe('top');
    expect(wallAhead(500, 300, 0, 10, box)).toBeNull();
  });

  it('keeps its long way while it has bounces, and ends at the next wall once they are spent', () => {
    expect(pinballWay(5000, 2, { d: 300 })).toBe(5000);
    expect(pinballWay(5000, 0, { d: 300 })).toBe(300);
    expect(pinballWay(200, 0, { d: 300 })).toBe(200); // never grows
  });

  it('bounces off the play line coming down, never on its way up from the launcher below it', () => {
    expect(wallAhead(500, 575, Math.PI / 2, 10, box)).toBe('floor');
    expect(wallAhead(500, 640, -Math.PI / 2, 10, box)).toBeNull();
    expect(nextWall(500, 300, Math.PI / 2, box)).toEqual({
      d: 600 - PINBALL.padPx - 300,
      kind: 'bottom',
    });
  });

  it('bounces in flight, ringing, meeting again what it met, and its way never grows', () => {
    const b = bolt({ x: 960, y: 300, angle: -0.2, left: 5000, speed: 1, bounce: null });
    b.bounce = { left: 1, dings: 0, at: { x: 0, y: 0 } };
    b.hits.add(7);
    steerPinball(b, 0.02, box);
    expect(b.angle).toBeCloseTo(Math.PI + 0.2, 9);
    expect(b.bounce).toMatchObject({ left: 0, dings: 1, at: { x: 960, y: 300 } });
    expect(b.hits.size).toBe(0);
    // Spent: it ends at the next wall, here the far side, and its way only shrinks from there.
    expect(b.left).toBeCloseTo(nextWall(960, 300, b.angle, box).d, 6);
    const before = b.left;
    steerPinball(b, 0.02, box);
    expect(b.left).toBeLessThanOrEqual(before);
  });

  it('previews its first two legs, from the launcher to a wall and on', () => {
    const legs = pinballLegs({ x: 500, y: 590 }, -1.2, box, 2);
    expect(legs).toHaveLength(3);
    expect(legs[0]).toEqual({ x: 500, y: 590 });
    expect(legs[1]?.y).toBeCloseTo(PINBALL.padPx, 6); // the top first
    const p = payPlan4(
      plan({ x: 600, y: 300 }),
      own('star_pony'),
      { x: 500, y: 590 },
      {
        ...box,
        bottom: 500,
      },
    );
    expect(p?.marks).toMatchObject({ kind: 'legs' });
    expect(p && isPhase3Mark(p.marks as { kind: string })).toBe(true);
  });

  it('flies at its own speed through everything, far enough for its bounces, its bounces by stage', () => {
    expect(boltSpeedPx('pinball', 100)).toBe(PINBALL.speedPxS);
    expect(boltSpeedPx('pinball', 900)).toBe(PINBALL.speedPxS);
    expect(flightSecondsFor('pinball', 750)).toBeCloseTo(750 / PINBALL.speedPxS, 9);
    const s = own('star_pony');
    expect(s.id).toBe('pinball');
    expect(s.count).toBe(PINBALL.bouncesByStage[s.stage]);
    const b = bolt({ left: 500, exact: true });
    applyLauncher(b, s, tier, 1);
    expect(b.bounce?.left).toBe(s.count);
    expect(b.pierce).toBe(ROLL_PIERCE);
    expect(b.left).toBe(PINBALL.wayPx);
    expect(payProgress(b)).toBe(PINBALL.depth);
  });
});

describe('the wave', () => {
  it('runs its two crests out to the sides at its speed and is done when both are out', () => {
    expect(crestsAt(500, 0.1, 0, 1000)).toEqual({
      l: 500 - WAVE.speedPxS * 0.1,
      r: 500 + WAVE.speedPxS * 0.1,
    });
    expect(crestsAt(500, 1, 0, 1000)).toEqual({ l: 0, r: 1000 });
    expect(waveDone(500, 0.2, 0, 1000)).toBe(false);
    expect(waveDone(500, 0.4, 0, 1000)).toBe(true);
  });

  it('meets what stands in its band as a crest sweeps past, and nothing above or below it', () => {
    expect(crestMeets(420, 300, 34, 300, 90, 500, 400)).toBe(true);
    expect(crestMeets(420, 300 + 45 + 34, 34, 300, 90, 500, 400)).toBe(true);
    expect(crestMeets(420, 300 + 45 + 35, 34, 300, 90, 500, 400)).toBe(false);
    expect(crestMeets(300, 300, 34, 300, 90, 500, 400)).toBe(false); // not reached yet
  });

  it('keeps its band at every stage and previews it across the screen', () => {
    const s = own('surf_soaker');
    expect(s.id).toBe('wave');
    expect(s.areaPx).toBe(WAVE.bandPx);
    expect(own('jumbo_squirt').areaPx).toBe(WAVE.bandPx);
    const p = payPlan4(plan({ x: 600, y: 300 }), s, { x: 640, y: 620 }, box);
    expect(p?.marks).toEqual({ kind: 'band', y: 300, left: 0, right: 1000, h: WAVE.bandPx });
  });
});

describe('the bola', () => {
  it('sweeps the width of its bar, passes through three and wraps a big one', () => {
    expect(BOLT_RADIUS * 1.2 * bolaReachMul(240, 1.2)).toBeCloseTo(120, 9);
    expect(isBig({ r: 30, ref: { isBoss: true } })).toBe(true);
    expect(isBig({ r: 60, ref: { def: { kind: 'giant' } } })).toBe(true);
    expect(isBig({ r: BOLA.bigRadiusPx, ref: {} })).toBe(true);
    expect(isBig({ r: 71, ref: { def: { kind: 'baddie' } } })).toBe(false); // a mop
    expect(isBig({ r: 34, ref: {} })).toBe(false);
    const s = own('saucer_spinner');
    expect(s.id).toBe('bola');
    expect(s.areaPx).toBe(BOLA.barByStage[s.stage]);
    expect(s.pierce).toBe(BOLA.pierce);
    expect(s.splash).toBeGreaterThan(0); // its third stage: a small splash on all it meets
    const b = bolt();
    applyLauncher(b, s, tier, 1);
    expect(b.bola).toEqual({ bar: s.areaPx, wrapped: false });
    expect(BOLT_RADIUS * b.size * (b.reachMul ?? 1)).toBeCloseTo((s.areaPx ?? 0) / 2, 6);
    const p = payPlan4(plan({ x: 600, y: 300 }), s, { x: 640, y: 620 }, box);
    expect(p?.marks).toEqual({
      kind: 'roller',
      from: { x: 640, y: 620 },
      to: { x: 600, y: 300 },
      half: (s.areaPx ?? 0) / 2,
    });
  });
});

describe('the freeze', () => {
  it('takes what is within its reach by the body, and sends shards to the neighbours, not itself', () => {
    const things = [creature(1, 500, 300), creature(2, 600, 300), creature(3, 800, 300)];
    expect(freezeTakes(things, 500, 300, 80).map((t) => t.id)).toEqual([1, 2]);
    expect(shardTargets(things, 500, 300, 1).map((t) => t.id)).toEqual([2]);
    expect(FREEZE.shardPx).toBeGreaterThan(100 - 34);
  });

  it('holds a frozen creature still, and a hit lets it go to shatter for its gold again and shards', () => {
    const t = { id: 1 };
    expect(isFrozen(t)).toBe(false);
    setFrozen(t, true);
    expect(isFrozen(t)).toBe(true);
    expect(takeFrozen(t)).toBe(true);
    expect(isFrozen(t)).toBe(false);
    expect(takeFrozen(t)).toBe(false);
    const paid: number[] = [];
    const hit: number[] = [];
    const things: Hittable[] = [
      creature(1, 500, 300),
      creature(2, 590, 300),
      creature(3, 590, 300, { state: 'dying' }),
      creature(4, 900, 300),
    ];
    let drawn = 0;
    shatterHooks.onShatter = () => drawn++;
    shatter(
      {
        hittables: () => things,
        pay: (g) => (paid.push(g), g),
        float: () => undefined,
        hit: (h, b) => (hit.push(h.id), expect(b.perfect).toBe(false)),
      },
      { x: 500, y: 300, size: 100 },
      1,
      10,
      bolt({ perfect: true }),
    );
    shatterHooks.onShatter = null;
    expect(paid).toEqual([10]);
    expect(hit).toEqual([2]); // a live neighbour; not itself, not one already sent off, not one far away
    expect(drawn).toBe(1);
  });

  it('freezes only live plain creatures, never the boss, a prop or the singer', () => {
    expect(holdable(creature(1, 0, 0))).toBe(true);
    expect(holdable(creature(1, 0, 0, { isBoss: true }))).toBe(false);
    expect(holdable(creature(1, 0, 0, { def: { kind: 'singer' } }))).toBe(false);
    expect(holdable(creature(1, 0, 0, { state: 'flung' }))).toBe(false);
    expect(holdable({ ...creature(1, 0, 0), kind: 'prop' })).toBe(false);
    expect(livePlain(creature(1, 0, 0, { def: { kind: 'singer' } }))).toBe(true);
  });

  it('grows its reach as a splash does and lands on the spot it was aimed at', () => {
    const s = own('blizzard_blaster');
    expect(s.id).toBe('freeze');
    expect(s.areaPx).toBeGreaterThanOrEqual(FREEZE.radiusPx);
    expect(s.columnS).toBe(FREEZE.seconds);
    const b = bolt({ left: 470, exact: false });
    applyLauncher(b, s, tier, 1);
    expect(b.landing).toEqual({ kind: 'freeze', r: s.areaPx, s: FREEZE.seconds });
    expect(b.over).toBe(LOB.descentPx);
    expect(b.left).toBe(400);
    expect(b.pierce).toBe(0);
    const p = payPlan4(plan({ x: 600, y: 300 }), s, { x: 640, y: 620 }, box);
    expect(p?.marks).toEqual({ kind: 'flake', x: 600, y: 300 });
    expect(p?.endRadius).toBe(s.areaPx);
  });
});

describe('the vortex', () => {
  it('takes what comes within its reach and draws it most of the way in, eased', () => {
    expect(inWhirl(700, 300, 34, 500, 300, 200)).toBe(true);
    expect(inWhirl(735, 300, 34, 500, 300, 200)).toBe(false);
    expect(pullShare(0)).toBe(0);
    expect(pullShare(VORTEX.seconds)).toBeCloseTo(VORTEX.pullShare, 9);
    expect(pullShare(VORTEX.seconds / 2)).toBeCloseTo(VORTEX.pullShare / 2, 9);
    expect(pullShare(VORTEX.seconds * 2)).toBeCloseTo(VORTEX.pullShare, 9);
    expect(pullOffset(700, 300, 500, 300, 0.5)).toEqual({ x: -100, y: 0 });
  });

  it('moves a pulled creature by an offset added to its own place, and none with the arm off', () => {
    const t = { id: 1 };
    expect(pullX(t)).toBe(0);
    expect(pullY(t)).toBe(0);
    setPull(t, { x: -40, y: 12 });
    expect([pullX(t), pullY(t)]).toEqual([-40, 12]);
    setPull(t, null);
    expect([pullX(t), pullY(t)]).toEqual([0, 0]);
  });

  it('keeps its reach at every stage, and previews a ring with spiral arms', () => {
    const s = own('turbo_tornado');
    expect(s.id).toBe('vortex');
    expect(s.areaPx).toBe(VORTEX.radiusPx);
    expect(own('black_hole_blaster').areaPx).toBe(VORTEX.radiusPx);
    const p = payPlan4(plan({ x: 600, y: 300 }), s, { x: 640, y: 620 }, box);
    expect(p?.marks).toEqual({ kind: 'spiral', x: 600, y: 300, r: VORTEX.radiusPx });
    expect(p?.endRadius).toBe(VORTEX.radiusPx);
  });
});

describe('the phase-3 bolts', () => {
  it('lob a rain cloud, a wave and a vortex onto the spot, meeting only what is there', () => {
    for (const id of ['oasis_soaker', 'surf_soaker', 'turbo_tornado']) {
      const s = own(id);
      const b = bolt({ left: 470, exact: false });
      applyLauncher(b, s, tier, 1);
      expect(b.landing?.kind, id).toBe(s.id);
      expect(b.over, id).toBe(LOB.descentPx);
      expect(b.left, id).toBe(400);
      expect([b.pierce, b.ricochets, b.floorBounce], id).toEqual([0, 0, false]);
    }
    expect(
      payPlan4(plan({ x: 600, y: 300 }), own('oasis_soaker'), { x: 640, y: 620 }, box)?.marks,
    ).toMatchObject({ kind: 'cloud', x: 600, y: 300 - RAIN.cloudLiftPx });
  });

  it('keep nothing from the last shot on a pooled bolt, whatever the next launcher', () => {
    const b = bolt({ left: 500 });
    applyLauncher(b, own('star_pony'), tier, 1);
    expect(b.bounce).not.toBeNull();
    for (const id of ['banana_blaster', 'snake_blaster', 'popcorn_popper', 'shark_soaker']) {
      Object.assign(b, { left: 500, x: 640, y: 620 });
      applyLauncher(b, own(id), tier, 1);
      expect([b.bounce, b.landing, b.bola], id).toEqual([null, null, null]);
    }
  });

  it("widen a lob's last stretch to at least a frame's step, so its last step is always swept", () => {
    const b = bolt({ left: 300, speed: 1, over: LOB.descentPx });
    b.landing = { kind: 'rain', r: 120, s: 3 };
    steerBolt(b, [], 0, 0.05);
    expect(b.over).toBeCloseTo(BOLT_SPEED * 0.05, 6);
    steerBolt(b, [], 0, 0.001);
    expect(b.over).toBe(LOB.descentPx);
    const plain = bolt({ over: null });
    steerBolt(plain, [], 0, 0.05);
    expect(plain.over).toBeNull();
  });

  it('copy a bolt for later hits with its own hits and no first-shot bullseye', () => {
    const b = bolt({ perfect: true });
    b.hits.add(3);
    const c = laterBolt(b);
    expect(c.perfect).toBe(false);
    expect(c.hits.size).toBe(0);
    expect(b.hits.size).toBe(1);
  });

  it('each have their own sounds', () => {
    for (const id of [
      'rainStart',
      'pinballDing',
      'waveSurf',
      'bolaWrap',
      'freezeCrackle',
      'iceShatter',
      'vortexWhirl',
      'vortexBurst',
    ] as const)
      expect(PAY_SOUND[id].length, id).toBeGreaterThan(0);
  });

  it('pop something in the model and are never weaker than the payload they stood in for', () => {
    for (const id of [
      'oasis_soaker',
      'summit_storm',
      'star_pony',
      'surf_soaker',
      'sandstorm_blower',
      'jumbo_squirt',
      'saucer_spinner',
      'mammoth_mangonel',
      'blizzard_blaster',
      'turbo_tornado',
      'hover_suck_blaster',
      'black_hole_blaster',
    ]) {
      const on = launcherFor(facts(id), true);
      const off = launcherFor(facts(id), false);
      expect(popsPerShot(on, 'row') + popsPerShot(on, 'grid'), id).toBeGreaterThan(0);
      const beat = ENGINES[rowOf(id)?.engine ?? 'sling'].beatMs;
      expect(popsPerSecond(on, beat * (on.reloadMul ?? 1)), id).toBeGreaterThanOrEqual(
        popsPerSecond(off, beat) - 1e-9,
      );
    }
  });
});
