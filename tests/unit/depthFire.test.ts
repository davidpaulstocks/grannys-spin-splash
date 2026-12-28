import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/poki', () => ({ measure: vi.fn() }));

import { forcedArms } from '../../src/systems/experiments';
import type { Bolt, FireHost } from '../../src/scenes/carnival/controls/fire.types';
import type { AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import { planShot } from '../../src/scenes/carnival/controls/shotPlan';
import { DepthFire, depthFire } from '../../src/scenes/carnival/depthfire/DepthFire';
import type { DepthFlight } from '../../src/scenes/carnival/depthfire/DepthFire';
import { depthFireOn } from '../../src/scenes/carnival/depthfire/depthFireArm';
import { DepthFireLog } from '../../src/scenes/carnival/depthfire/DepthFireLog';
import { BANDS, FAR_SCALE } from '../../src/scenes/carnival/depthfire/depthfire.data';
import * as r from '../../src/scenes/carnival/depthfire/depthFireRules';
import { launcherInPlay } from '../../src/scenes/carnival/launchers/launcherInPlay';
import { BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';

const UP = -Math.PI / 2;
const span = r.spanFor(70, 570);
const from = { x: 640, y: 640 };
const place = { span, lawn: { nearY: 650, footY: 530 }, topY: 24, boss: () => false };
const plain = { ...launcherInPlay({ id: 'pistol', rarityRank: 0, powerRating: 100 }), id: 'bomb' };

const host = (entries: AimEntry[] = []): FireHost =>
  ({
    muzzle: () => from,
    runMs: () => 1000,
    tier: () => 0,
    hittables: () => [],
    assistTargets: () => entries,
  }) as unknown as FireHost;

const bolt = (over: Partial<Bolt> = {}): Bolt =>
  ({
    alive: true,
    x: from.x,
    y: from.y,
    angle: UP,
    exact: true,
    left: 400,
    size: 1,
    pierce: 0,
    ricochets: 0,
    splash: 60,
    speed: 1,
    fixed: false,
    cageOnly: false,
    hits: new Set<number>(),
    shot: { kind: 'pull', power: 0.6 },
    ...over,
  }) as unknown as Bolt;

afterEach(() => {
  depthFire.live = null;
});

describe('how deep a pull lands', () => {
  it('half a pull lands 57% deep and a full one on the back line', () => {
    expect(r.depthFor(0.5)).toBeCloseTo(0.574, 2);
    expect(r.depthFor(1)).toBe(1);
    expect(span.backY).toBe(100);
  });
  it('no pull at any angle lands above the back line, and a harder pull is always deeper', () => {
    depthFire.live = new DepthFire(place);
    for (let a = UP - 1.2; a <= UP + 1.2; a += 0.1) {
      let last = Infinity;
      for (let p = 0; p <= 1.001; p += 0.1) {
        const y = planShot(host(), 5, a, false, p).point.y;
        expect(y).toBeGreaterThanOrEqual(span.backY - 0.01);
        expect(y).toBeLessThanOrEqual(last + 0.01);
        last = y;
      }
    }
    expect(planShot(host(), 5, UP, false, 1).point.y).toBeCloseTo(span.backY, 3);
  });
  it('a click above the back line lands on it; one below lands where it points', () => {
    depthFire.live = new DepthFire(place);
    expect(planShot(host(), 5, UP, false, 1, { dist: 620 }).point.y).toBeCloseTo(span.backY, 3);
    expect(planShot(host(), 5, UP, false, 1, { dist: 300 }).point.y).toBeCloseTo(340, 3);
  });
  it('a full pull strikes the fence, not the sky, but a creature flying above it is still reached', () => {
    const fence = r.spanFor(70, 570, 180);
    expect(fence.backY).toBe(180);
    depthFire.live = new DepthFire({ ...place, span: fence });
    expect(planShot(host(), 5, UP, false, 1).point.y).toBeCloseTo(180, 3);
    const e = { id: 7, t: { x: 640, y: 90, r: 30, body: 30 } } as unknown as AimEntry;
    expect(planShot(host([e]), 5, UP, false, 0.9).lock?.id).toBe(7);
    expect(planShot(host([e]), 5, UP, false, 0.4).lock).toBeNull();
    expect(planShot(host([e]), 5, UP, false, 1, { dist: 550 }).lock?.id).toBe(7);
  });
  it('a creature just past the back line can still be snapped to', () => {
    depthFire.live = new DepthFire(place);
    const e = { id: 7, t: { x: 640, y: 85, r: 40, body: 40 } } as unknown as AimEntry;
    expect(planShot(host([e]), 5, UP, false, 1).lock?.id).toBe(7);
  });
  it('with the arm off a full pull flies past the back line, as before', () => {
    expect(planShot(host(), 5, UP, false, 1).point.y).toBeLessThan(span.backY);
  });
});

describe('the arc', () => {
  it('follows the pull; a tap is a throw; a lobber lobs and a piercer zings', () => {
    expect(r.bandFor(BANDS.lobBelow - 0.01, false, 'bomb')).toBe('lob');
    expect(r.bandFor(0.6, false, 'bomb')).toBe('throw');
    expect(r.bandFor(0.81, false, 'bomb')).toBe('zinger');
    expect(r.bandFor(0.1, true, 'bomb')).toBe('throw');
    expect(r.bandFor(1, false, 'lobber')).toBe('lob');
    expect(r.bandFor(0.1, false, 'piercer')).toBe('zinger');
  });
  it('is never longer than its caps', () => {
    for (const b of ['lob', 'throw', 'zinger'] as const)
      for (const u of [0, 0.5, 1]) {
        expect(r.flightSeconds(b, u, false, false)).toBeLessThanOrEqual(0.55);
        expect(r.flightSeconds(b, u, false, true)).toBeLessThanOrEqual(0.35);
        expect(r.flightSeconds(b, u, true, false)).toBeLessThanOrEqual(0.3);
      }
  });
  it('a lob rises highest, a zinger least, and every arc starts and ends on its line', () => {
    expect(r.liftAt('lob', 0.5, 400)).toBeCloseTo(220);
    expect(r.liftAt('zinger', 0.5, 400)).toBeCloseTo(60);
    expect(r.liftAt('throw', 0, 400)).toBe(0);
    expect(r.liftAt('throw', 1, 400)).toBe(0);
  });
  it('never leaves the top of the screen', () => {
    for (const b of ['lob', 'throw', 'zinger'] as const)
      for (const p of r.arcPoints(from, { x: 640, y: 100 }, b, 20, 24))
        expect(p.y).toBeGreaterThanOrEqual(24);
  });
  it('comes down on the first thing on its line', () => {
    expect(r.firstMeet(from, UP, 500, [{ x: 640, y: 340, r: 40 }], 10)).toBeCloseTo(250);
    expect(r.firstMeet(from, UP, 500, [{ x: 740, y: 340, r: 40 }], 10)).toBe(500);
    expect(r.firstMeet(from, UP, 500, [{ x: 640, y: 700, r: 40 }], 10)).toBe(500);
  });
});

describe('a bomb in flight', () => {
  const throwOne = (d: DepthFire, b: Bolt, shots = 5): DepthFlight | undefined => {
    d.launch(b, plain as never, shots, []);
    return d.flights.get(b);
  };
  it('flies for the time the lead was told, whatever its angle', () => {
    const d = new DepthFire(place);
    d.planning(0.6, false, 5);
    const told = d.lead(from, plain as never)?.(400) ?? 0;
    const b = bolt();
    throwOne(d, b);
    expect(400 / ((b.speed ?? 0) * BOLT_SPEED)).toBeCloseTo(told, 6);
  });
  it('shrinks all the way back while its shadow runs up the lawn to the fence', () => {
    const d = new DepthFire(place);
    const b = bolt({ left: from.y - span.backY, shot: { kind: 'pull', power: 1 } });
    throwOne(d, b);
    let size = Infinity;
    let y = Infinity;
    for (let k = 0; k <= 10; k++) {
      b.y = from.y + (span.backY - from.y) * (k / 10);
      const s = d.shadow(b, 20);
      expect(d.scale(b)).toBeLessThanOrEqual(size);
      expect(s?.y ?? 0).toBeLessThanOrEqual(y);
      size = d.scale(b);
      y = s?.y ?? 0;
    }
    expect(size).toBeCloseTo(FAR_SCALE);
    expect(y).toBeCloseTo(place.lawn.footY);
    expect(d.splash(b)).toBe(1.3);
  });
  it('a zinger that hit carries on once, never past the back line; a throw does not', () => {
    const d = new DepthFire(place);
    const b = bolt({ shot: { kind: 'pull', power: 0.9 } });
    throwOne(d, b);
    expect(b.pierce).toBe(1);
    b.y = 300;
    b.left = 2;
    d.afterMove();
    expect(b.left).toBe(2);
    b.hits.add(1);
    d.afterMove();
    expect(b.left).toBeCloseTo(0.15 * 470);
    expect(d.carriesOn(b)).toBe(true);
    expect(d.lift(b)).toBe(0);
    b.left = 1;
    d.afterMove();
    expect(b.left).toBe(1);
    const far = bolt({ shot: { kind: 'pull', power: 1 } });
    throwOne(d, far);
    Object.assign(far, { y: 110, left: 2 });
    far.hits.add(1);
    d.afterMove();
    expect(far.y - far.left).toBeCloseTo(span.backY);
    const t = bolt();
    throwOne(d, t);
    expect(t.pierce).toBe(0);
  });
  it('a hop ends its arc and hands the picture back', () => {
    const d = new DepthFire(place);
    const b = bolt();
    throwOne(d, b);
    expect(d.carriesOn(b)).toBe(false);
    expect(d.lift(b)).toBeNull();
  });
  it('leaves launchers with a flight of their own alone', () => {
    const d = new DepthFire(place);
    const b = bolt();
    d.launch(b, { ...plain, id: 'boomerang' } as never, 5, []);
    expect(b.speed).toBe(1);
    expect(d.lift(b)).toBeNull();
    expect(d.scale(b)).toBe(1);
  });
});

describe('the arm', () => {
  it('can be forced, and the kill switch beats it', () => {
    expect(forcedArms('?arm=depthfire:on')).toEqual({ depthfire: 'on' });
    expect(depthFireOn(false)).toBe(false);
  });
  it('says one line for the playtest', () => {
    const d = new DepthFire(place);
    const log = new DepthFireLog();
    d.onThrow = (f) => log.thrown(f, f.power === 1);
    const b = bolt({ left: 540, shot: { kind: 'pull', power: 1 } });
    d.launch(b, plain as never, 5, []);
    b.hits.add(1);
    log.step(400, d.flights);
    log.step(400, d.flights);
    expect(log.line()).toBe(
      '[df] firstHitMs 400, shots15 1, hits15 1, powerThirds 0/0/1, clampedShare 1.00, laneShare 0.00/0.00/1.00, lob/throw/zinger 0/0/1',
    );
  });
});
