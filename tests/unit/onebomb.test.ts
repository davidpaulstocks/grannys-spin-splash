/** One bomb a throw in the Garden (docs/GARDEN_ONEBOMB_2026-12-29.md): one projectile whatever the blaster, a row it truly lands on, a count of hits in a row, and few effects at once. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';
import { forceCalm } from '../../src/scenes/carnival/calm/calmRules';
import type { Bolt, Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { DepthFire, type DepthPlace } from '../../src/scenes/carnival/depthfire/DepthFire';
import { backReach, depthAt, lawnY } from '../../src/scenes/carnival/depthfire/depthFireRules';
import { holdTier } from '../../src/scenes/carnival/hold/holdRules';
import { hitFreezeMs } from '../../src/scenes/carnival/impact/hitFreezeRules';
import { RARITY_ORDER } from '../../src/entities/gun/gun.types';
import { LAUNCHER_DEFS } from '../../src/scenes/carnival/launchers/launcherDefs';
import { launcherInPlay } from '../../src/scenes/carnival/launchers/launcherInPlay';
import { CalloutLadder, RainbowMeter } from '../../src/scenes/carnival/moments/momentRules';
import { chaseFor } from '../../src/scenes/carnival/depthfire/calmFlight';
import {
  aimPx,
  airMs,
  oneRow,
  oneSides,
  rowAt,
  rowSize,
} from '../../src/scenes/carnival/onebomb/oneAir';
import {
  ONE,
  ONE_CALLOUTS,
  ONE_FX,
  ONE_RAINBOW,
} from '../../src/scenes/carnival/onebomb/onebomb.data';
import { HOLD_MS } from '../../src/scenes/carnival/onebomb/onebomb.weight.data';
import {
  enterOneBomb,
  forceOneBomb,
  hitPayOf,
  oneBolt,
  oneBombFor,
  oneBombNow,
  oneCoins,
  oneFew,
  oneOr,
  readyAfter,
  straightTo,
} from '../../src/scenes/carnival/onebomb/onebombRules';
import { missEnds } from '../../src/scenes/carnival/onebomb/streak';
import { stoodBefore } from '../../src/scenes/carnival/onebomb/veil';
import {
  paceAt,
  pushAt,
  pushOf,
  thumpFor,
  timeLeft,
  whooshPitch,
} from '../../src/scenes/carnival/onebomb/weightRules';

type Def = (typeof LAUNCHER_DEFS)[number];
const thrownBy = (g: Def) => launcherInPlay({ ...g, rarityRank: RARITY_ORDER.indexOf(g.rarity) });

beforeEach(() => {
  forceCalm(true);
  forceOneBomb(true);
});
afterEach(() => {
  forceCalm(null);
  forceOneBomb(null);
  oneRow.place = null;
});

describe('the switch', () => {
  it('is the Garden alone, and ?onebomb=0 turns it off where test links work', () => {
    forceOneBomb(null);
    expect(oneBombFor('garden', '', true)).toBe(true);
    expect(oneBombFor('kitchen', '', true)).toBe(false);
    expect(oneBombFor(undefined, '', true)).toBe(false);
    expect(oneBombFor('garden', '?onebomb=0', true)).toBe(false);
    expect(oneBombFor('garden', '?onebomb=0', false)).toBe(true);
    enterOneBomb('kitchen');
    expect(oneBombNow()).toBe(false);
    expect(oneOr(1, 2)).toBe(1);
    expect(oneFew(10, 0.5)).toBe(10);
    expect(oneCoins(12)).toBe(12);
    expect(readyAfter(0, 300, 900)).toBe(300);
  });
});

describe('a throw', () => {
  it('is one plain bomb for every blaster in the catalogue', () => {
    expect(LAUNCHER_DEFS.length).toBeGreaterThan(70);
    for (const g of LAUNCHER_DEFS) {
      const l = thrownBy(g);
      const { id, fan, burst, splash, bounces, pierce, puddleS } = l;
      expect({ id, fan, burst, splash, bounces, pierce, puddleS }, g.id).toEqual({
        id: 'bomb',
        fan: 1,
        burst: 1,
        splash: 0,
        bounces: 0,
        pierce: 0,
        puddleS: 0,
      });
      expect(l.gunId).toBeDefined();
      expect(l.size).toBeGreaterThanOrEqual(ONE.size);
      expect(l.size).toBeLessThanOrEqual(ONE.sizeMax);
      const bonus = l.hitPay ?? 0;
      expect(bonus).toBeGreaterThanOrEqual(1);
      expect(bonus).toBeLessThanOrEqual(1.7);
    }
  });

  it('pays a little more a stage up the ladder', () => {
    expect(hitPayOf({ id: 'bomb', stage: 2 })).toBeGreaterThan(hitPayOf({ id: 'bomb', stage: 0 }));
  });

  it('ends at the first thing it meets, whatever power-up is held', () => {
    const b = {
      pierce: 3,
      ricochets: 2,
      floorBounce: true,
      wallMax: 2,
      splash: 90,
      landSplash: 60,
      puddle: {},
      size: 4,
    } as unknown as Bolt;
    oneBolt(b);
    expect(b).toMatchObject({ pierce: 0, ricochets: 0, wallMax: 0, splash: 0, landSplash: 0 });
    expect(b.puddle).toBeNull();
    expect(b.floorBounce).toBe(false);
    expect(b.size).toBe(ONE.sizeMax);
  });

  it('goes where a click points, not to whatever stands along its line', () => {
    expect(straightTo(400, { t: {} })).toBe(true);
    expect(straightTo(400, null)).toBe(true);
    expect(straightTo(undefined, { t: {} })).toBe(false);
    expect(straightTo(400, { t: { prize: true } })).toBe(false);
    forceOneBomb(false);
    expect(straightTo(400, { t: {} })).toBe(false);
  });

  it('is down before the next can leave', () => {
    const b = { alive: true, left: BOLT_SPEED * 0.8, speed: 1 } as Bolt;
    expect(airMs([b])).toBeCloseTo(801, 0);
    expect(airMs([{ ...b, alive: false }])).toBe(0);
    expect(readyAfter(1000, 300, 801)).toBe(1801);
    expect(readyAfter(1000, 300, 0)).toBe(1300);
  });
});

describe('hits in a row', () => {
  it('lose one at a miss (HUD truth: a miss no longer clears the chain)', () => {
    const p = { combo: { chain: 7 } };
    let told = 0;
    missEnds(p as never, () => told++)(0, 0);
    expect(p.combo.chain).toBe(6);
    expect(told).toBe(1);
    forceOneBomb(false);
    p.combo.chain = 7;
    missEnds(p as never, () => told++)(0, 0);
    expect(p.combo.chain).toBe(7);
  });

  it('shout at their own marks, and earn a rainbow', () => {
    const ladder = new CalloutLadder();
    const at: number[] = [];
    for (let n = 1; n <= 20; n++) if (ladder.reach(n)) at.push(n);
    expect(at).toEqual(ONE_CALLOUTS.filter((_, i) => i < at.length));
    expect(at.length).toBeGreaterThanOrEqual(3);
    expect(new RainbowMeter().asks).toBe(ONE_RAINBOW.first);
  });
});

describe('the dives at Granny', () => {
  it('are fewer, further apart and slower than with blasts that take several', () => {
    const one = holdTier(1);
    forceOneBomb(false);
    const was = holdTier(1);
    expect(one.share).toBeLessThan(was.share);
    expect(one.gapS).toBeGreaterThan(was.gapS);
    expect(one.flightS).toBeGreaterThan(was.flightS);
  });
});

describe('the looks', () => {
  it('keep few things live at once', () => {
    expect(ONE_FX.words).toBeLessThanOrEqual(2);
    expect(oneCoins(12)).toBe(ONE_FX.coins);
    expect(oneCoins(40)).toBe(40);
    expect(oneFew(10, 0.5)).toBe(5);
    expect(oneFew(1, 0.1)).toBe(1);
    expect(oneFew(0, 0.5)).toBe(0);
  });

  it('hold for a hit alone, 60 ms at the most, on a phone too', () => {
    const ask = { ms: 200, low: true, frozenMs: 0, sinceLastMs: 1e6 };
    expect(hitFreezeMs({ ...ask, place: 'last' } as never)).toBe(HOLD_MS);
    expect(HOLD_MS).toBeLessThanOrEqual(60);
    expect(hitFreezeMs({ ...ask, place: 'none' } as never)).toBe(0);
  });
});

describe('the weight of a throw', () => {
  it('leaves fast, slows, and takes the same time as an even flight', () => {
    expect(paceAt(0)).toBeGreaterThan(1.2);
    expect(paceAt(1)).toBeLessThan(0.8);
    let s = 0;
    for (let i = 0; i < 1000; i++) s += 1 / paceAt((i + 0.5) / 1000) / 1000;
    expect(s).toBeCloseTo(1, 2);
    expect(timeLeft(0)).toBeCloseTo(1, 6);
    expect(timeLeft(1)).toBeCloseTo(0, 6);
    expect(timeLeft(0.5)).toBeGreaterThan(0.5);
  });

  it('pushes the camera once and lets go, harder for a fuller pull', () => {
    expect(pushAt(-1)).toBe(0);
    expect(pushAt(0)).toBe(0);
    expect(pushAt(40)).toBeGreaterThan(0.9);
    expect(pushAt(130)).toBe(0);
    expect(pushOf(1)).toBeGreaterThan(pushOf(0.2));
    expect(whooshPitch(1)).toBeGreaterThan(whooshPitch(0));
  });

  it('thumps lower and softer far away, and less for a miss', () => {
    expect(thumpFor(1, true).pitch).toBeLessThan(thumpFor(0, true).pitch);
    expect(thumpFor(1, true).gain).toBeLessThan(thumpFor(0, true).gain);
    expect(thumpFor(0.5, false).gain).toBeLessThan(thumpFor(0.5, true).gain);
  });
});

describe('the row it comes down on', () => {
  const span = { nearY: 490, backY: 180, sides: [100, 1180] as const };
  const place: DepthPlace = {
    span,
    lawn: { nearY: 518, footY: 389 },
    topY: 20,
    boss: () => false,
  };
  const plain = thrownBy(LAUNCHER_DEFS[0] as Def);

  /** Throws one at height `y` (at a creature there, or at nothing) and flies it down. */
  function land(y: number, at: boolean, vx = 0) {
    const live = new DepthFire(place);
    const from = { x: 640, y: 690 };
    let h = { id: 1, x: 500, y, r: 40, kind: 'target' } as unknown as Hittable;
    const way = Math.hypot(500 - from.x, y - from.y);
    const b = {
      ...from,
      angle: Math.atan2(y - from.y, 500 - from.x),
      left: way,
      exact: true,
      alive: true,
      speed: 1,
      size: 1,
      hits: new Set<number>(),
      splash: 0,
      pierce: 0,
      ricochets: 0,
      high: false,
    } as unknown as Bolt;
    const things = (): Hittable[] => (at ? [h] : []);
    live.launch(b, plain, 9, things());
    const dt = 1 / 60;
    const seen: number[] = [];
    for (let i = 0; i < 240 && b.alive; i++) {
      h = { ...h, x: h.x + vx * dt } as Hittable;
      live.steer(b, things(), dt);
      const step = Math.min(b.left, BOLT_SPEED * (b.speed ?? 1) * dt);
      b.x += Math.cos(b.angle) * step;
      b.y += Math.sin(b.angle) * step;
      b.left -= step;
      seen.push(live.scale(b));
      if (at && !b.high && Math.hypot(b.x - h.x, b.y - h.y) < h.r + 24) b.alive = false;
      if (b.left <= 0) b.alive = false;
    }
    return {
      row: live.shadow(b, 1)?.y ?? NaN,
      drawn: b.y - (live.lift(b) ?? 0),
      seen,
      high: b.high,
    };
  }

  it('is the row of the creature it was thrown at, near or far, standing or walking', () => {
    oneRow.place = () => place;
    for (const y of [470, 400, 300, 230])
      for (const vx of [0, 60]) {
        const r = land(y, true, vx);
        expect(r.high, `${y}`).toBe(false);
        expect(Math.abs(r.row - (rowAt(y)?.y ?? NaN)), `${y} ${vx}`).toBeLessThan(8);
      }
  });

  it('is where the ring lies when it was thrown at nothing, and the bomb is drawn down there', () => {
    for (const y of [470, 400, 300]) {
      const r = land(y, false);
      const ring = lawnY(depthAt(y, span), place.lawn);
      expect(Math.abs(r.row - ring)).toBeLessThan(4);
      expect(Math.abs(r.drawn - ring)).toBeLessThan(6);
      expect(r.high).toBe(true);
    }
  });

  it('draws the bomb smaller all the way out, and a far splash smaller', () => {
    oneRow.place = () => place;
    const { seen } = land(220, true);
    for (let i = 1; i < seen.length; i++)
      expect(seen[i]).toBeLessThanOrEqual((seen[i - 1] ?? 0) + 1e-6);
    expect(rowSize(200)).toBeLessThan(rowSize(600));
  });

  it('is a miss when it is aimed at nothing, and a thumb is allowed more than a mouse', () => {
    const h = { id: 1, x: 0, y: 0, r: 40, kind: 'target' } as unknown as Hittable;
    expect(aimPx(true)).toBeGreaterThan(aimPx(false));
    const at = (x: number) => chaseFor({ x, y: 0 }, 1, [h], (o) => o);
    expect(at(40 + aimPx() - 1)).toBe(1);
    expect(at(40 + aimPx() + 1)).toBeNull();
  });

  it('is always inside the picture', () => {
    const from = { x: 640, y: 690 };
    const s = { ...span, ...oneSides(100, 1180) };
    for (let a = -3.1; a < 0; a += 0.1) {
      const x = from.x + Math.cos(a) * backReach(from, a, s);
      expect(x).toBeGreaterThan(100);
      expect(x).toBeLessThan(1180);
    }
    forceOneBomb(false);
    expect(oneSides(0, 10)).toEqual({});
  });

  it('is veiled only by what stands nearer than it', () => {
    const bush = { x: 0, y: 20, rx: 50, ry: 40, footY: 60 } as never;
    const mid = { x: 0, y: 0 };
    expect(stoodBefore(bush, 10, 30, mid)).toBe(true);
    expect(stoodBefore(bush, 10, 70, mid)).toBe(false);
    expect(stoodBefore(bush, 90, 30, mid)).toBe(false);
  });
});
