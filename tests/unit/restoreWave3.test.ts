import { describe, expect, it, vi } from 'vitest';

import {
  arcPoint,
  feedAfter,
  feedTarget,
  reachFor,
  sparkDue,
} from '../../src/scenes/restore/cast/castRules';
import { PointerStill } from '../../src/scenes/restore/guide/stillnessPointer';
import { handDue, handPlace } from '../../src/scenes/restore/guide/guideRules';
import { keyDirection, steerPoint } from '../../src/scenes/restore/hose/hoseRules';
import { routeWater } from '../../src/scenes/restore/restoreFrame';
import {
  FEED_CAP_SHARE,
  FEED_SOAK_PER_CELL,
  HAND_TRAVEL_MS,
  HINT_AFTER_MS,
  OPEN_HAND_MS,
  SOAK_REACH,
  SOAK_REACH_FIRST,
  STILL_HAND_MS,
  STILL_HAND_WINDOW_MS,
  STILL_POINTER_PX,
} from '../../src/scenes/restore/restore.data';
import type { RestorePorts, RestoreRun } from '../../src/scenes/restore/restore.types';

describe('the reach of the first musician', () => {
  it('is wider until the first musician of a place is back', () => {
    expect(reachFor(0)).toBe(SOAK_REACH_FIRST);
    expect(reachFor(1)).toBe(SOAK_REACH);
    expect(SOAK_REACH_FIRST).toBeGreaterThanOrEqual(2);
  });
});

describe('feeding the glowing musician from fresh colour', () => {
  const m = (seat: number, x: number, state: 'faded' | 'soaking' | 'back' | 'hidden') => ({
    seat,
    x,
    y: 0,
    state,
  });
  it('picks the faded or soaking one nearest the painted spot, lowest seat on a tie', () => {
    const ms = [m(0, 0, 'back'), m(1, 100, 'faded'), m(2, 500, 'soaking'), m(3, 300, 'hidden')];
    expect(feedTarget(ms, 450, 0)).toBe(2);
    expect(feedTarget(ms, 120, 0)).toBe(1);
    expect(feedTarget([m(0, 0, 'back'), m(1, 0, 'hidden')], 0, 0)).toBeNull();
    expect(feedTarget([m(0, 10, 'faded'), m(1, -10, 'faded')], 0, 0)).toBe(0);
  });

  it('adds a fraction per fresh cell and never passes the cap', () => {
    const one = feedAfter(0, 10);
    expect(one.soak).toBeCloseTo(10 * FEED_SOAK_PER_CELL, 6);
    expect(one.gained).toBeCloseTo(one.soak, 6);
    const full = feedAfter(0.4, 1000);
    expect(full.soak).toBe(FEED_CAP_SHARE);
    expect(full.gained).toBeCloseTo(FEED_CAP_SHARE - 0.4, 6);
  });

  it('gives nothing to a musician already at the cap, or for no fresh colour', () => {
    expect(feedAfter(FEED_CAP_SHARE, 50).gained).toBe(0);
    expect(feedAfter(0.7, 50)).toEqual({ soak: 0.7, gained: 0 });
    expect(feedAfter(0.1, 0).gained).toBe(0);
    expect(feedAfter(0.1, -3).gained).toBe(0);
  });

  it('feeding alone cannot bring a musician back: the cap is under 1', () => {
    expect(FEED_CAP_SHARE).toBeLessThan(1);
    expect(feedAfter(0, 1e9).soak).toBeLessThan(1);
  });

  it('needs most of a quarter of the screen to be painted to reach the cap (a fence painter earns it, not gets it free)', () => {
    const cells = FEED_CAP_SHARE / FEED_SOAK_PER_CELL;
    expect(cells).toBeGreaterThan(200);
    expect(cells).toBeLessThan(600);
  });

  it('lets a spark fly only after the gap and while under the cap', () => {
    expect(sparkDue(1000, 900, 110, 0, 8)).toBe(false);
    expect(sparkDue(1000, 880, 110, 0, 8)).toBe(true);
    expect(sparkDue(1000, 0, 110, 8, 8)).toBe(false);
  });

  it('bows a spark along its path and ends it on the musician', () => {
    const a = { x: 0, y: 100 };
    const b = { x: 100, y: 100 };
    expect(arcPoint(a, b, 0, 0.2)).toEqual({ x: 0, y: 100 });
    expect(arcPoint(a, b, 1, 0.2).x).toBeCloseTo(100, 6);
    expect(arcPoint(a, b, 1, 0.2).y).toBeCloseTo(100, 6);
    expect(arcPoint(a, b, 0.5, 0.2).y).toBeLessThan(100);
  });
});

describe('the water routes fresh colour to the cast', () => {
  const makePorts = (
    fresh: number,
    takers: Record<string, boolean>,
  ): { ports: RestorePorts; feed: ReturnType<typeof vi.fn> } => {
    const feed = vi.fn();
    const taker = (name: string): { takeWater: () => boolean } => ({
      takeWater: () => takers[name] ?? false,
    });
    const ports = {
      wash: { stamp: vi.fn(() => fresh) },
      gifts: { brushRadius: () => 40, soakPower: () => 1, ...taker('gifts') },
      twists: taker('twists'),
      travel: taker('travel'),
      leader: taker('leader'),
      cast: { ...taker('cast'), feed },
    } as unknown as RestorePorts;
    return { ports, feed };
  };
  const run = { leaving: false } as RestoreRun;
  const land = { x: 5, y: 6, seconds: 0.1, splash: false };

  it('feeds when fresh colour is painted and nothing but the cast took the water', () => {
    const { ports, feed } = makePorts(12, {});
    routeWater(ports, run, land);
    expect(feed).toHaveBeenCalledWith(12, land);
  });

  it('feeds even when the water landed on a musician, and not with no fresh colour', () => {
    const a = makePorts(7, { cast: true });
    routeWater(a.ports, run, land);
    expect(a.feed).toHaveBeenCalledWith(7, land);
    const b = makePorts(0, {});
    routeWater(b.ports, run, land);
    expect(b.feed).not.toHaveBeenCalled();
  });

  it('does not feed when a twist, a gift, the bus or the cage kept the water', () => {
    for (const name of ['twists', 'gifts', 'travel', 'leader']) {
      const { ports, feed } = makePorts(9, { [name]: true });
      routeWater(ports, run, land);
      expect(feed).not.toHaveBeenCalled();
    }
  });
});

describe('the glove comes to a still player', () => {
  const base = { idleMs: 0, stillMs: 0, sinceOpenMs: 20000, placeIndex: 0, soakedSinceOpen: true };
  it('is due after the hint delay with no soak, as before', () => {
    expect(handDue({ ...base, idleMs: HINT_AFTER_MS - 1 })).toBe(false);
    expect(handDue({ ...base, idleMs: HINT_AFTER_MS })).toBe(true);
  });

  it('is due when the pointer has been still in the first minute', () => {
    expect(handDue({ ...base, stillMs: STILL_HAND_MS - 1 })).toBe(false);
    expect(handDue({ ...base, stillMs: STILL_HAND_MS })).toBe(true);
    expect(handDue({ ...base, stillMs: STILL_HAND_MS, sinceOpenMs: STILL_HAND_WINDOW_MS })).toBe(
      false,
    );
  });

  it('is already out in a later place for its first seconds until something is soaked', () => {
    const kitchen = { ...base, placeIndex: 1, sinceOpenMs: 1000, soakedSinceOpen: false };
    expect(handDue(kitchen)).toBe(true);
    expect(handDue({ ...kitchen, sinceOpenMs: OPEN_HAND_MS })).toBe(false);
    expect(handDue({ ...kitchen, soakedSinceOpen: true })).toBe(false);
    expect(handDue({ ...kitchen, placeIndex: 0 })).toBe(false);
  });

  it('glides from the pointer to the ring, then scrubs there', () => {
    const from = { x: 800, y: 500 };
    const to = { x: 200, y: 150 };
    const start = handPlace(0, from, to, 60);
    expect(start.travelling).toBe(true);
    expect(start.x).toBeCloseTo(800, 6);
    const mid = handPlace(HAND_TRAVEL_MS / 2, from, to, 60);
    expect(mid.x).toBeLessThan(800);
    expect(mid.x).toBeGreaterThan(200);
    const there = handPlace(HAND_TRAVEL_MS + 1, from, to, 60);
    expect(there.travelling).toBe(false);
    expect(Math.abs(there.x - 200)).toBeLessThanOrEqual(60);
    expect(there.y).toBeCloseTo(150 + 6, 0);
  });
});

describe('PointerStill', () => {
  it('counts the time the pointer stays within the tolerance and restarts when it moves', () => {
    const p = new PointerStill();
    p.reset(0, 100, 100);
    expect(p.read(1000, 100 + STILL_POINTER_PX, 100)).toBe(1000);
    expect(p.read(3000, 101, 99)).toBe(3000);
    expect(p.read(3100, 200, 200)).toBe(0);
    expect(p.read(5100, 205, 200)).toBe(2000);
  });
});

describe('steering the aim with the keys', () => {
  const bounds = { left: 0, top: 0, right: 1280, bottom: 720 };
  it('reads opposite keys as no movement', () => {
    expect(keyDirection(true, true, false, false)).toEqual({ dx: 0, dy: 0 });
    expect(keyDirection(true, false, true, false)).toEqual({ dx: -1, dy: -1 });
    expect(keyDirection(false, true, false, true)).toEqual({ dx: 1, dy: 1 });
  });
  it('moves at the given speed, no faster on a diagonal, and stays on screen', () => {
    expect(steerPoint({ x: 100, y: 100 }, 1, 0, 1000, 500, bounds)).toEqual({ x: 600, y: 100 });
    const diag = steerPoint({ x: 100, y: 100 }, 1, 1, 1000, 500, bounds);
    expect(Math.hypot(diag.x - 100, diag.y - 100)).toBeCloseTo(500, 6);
    expect(steerPoint({ x: 1270, y: 5 }, 1, -1, 1000, 500, bounds)).toEqual({ x: 1280, y: 0 });
    expect(steerPoint({ x: 7, y: 8 }, 0, 0, 1000, 500, bounds)).toEqual({ x: 7, y: 8 });
  });
});
