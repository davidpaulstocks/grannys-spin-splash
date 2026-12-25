/**
 * Side-wall bounces (`src/scenes/carnival/wallbounce/`): where a step meets a side, the reflection
 * keeping the speed and the up-down way, the carry into the field, which bombs bounce and how many
 * times, the ceiling not bouncing, hops untouched, the bank-shot cap, and the cap's weight in a wave.
 */

import { describe, expect, it } from 'vitest';

import {
  BankLedger,
  isBankShot,
  waveKey,
  bounceOffWalls,
  carryAfter,
  reflectSide,
  skipsWalls,
  wallCrossing,
  wallMaxFor,
  type WallBolt,
} from '../../src/scenes/carnival/wallbounce/wallRules';

import { trailDots } from '../../src/scenes/carnival/wallbounce/trailRules';
import { WALL } from '../../src/scenes/carnival/wallbounce/wallBounce.data';
import { quotaFor, themeFor } from '../../src/scenes/carnival/waves/waveRules';
import type { Bolt, Hittable } from '../../src/scenes/carnival/controls/fire.types';

const WALLS = { left: 10, right: 710 };
const bolt = (o: Partial<WallBolt> = {}): WallBolt => ({
  x: 100,
  y: 800,
  angle: Math.PI + 0.6, // up and to the left
  left: 400,
  fixed: false,
  cageOnly: false,
  walls: 0,
  wallMax: 1,
  ...o,
});

describe('wall crossing and reflection', () => {
  it('finds where an outward step meets the left wall', () => {
    const hit = wallCrossing(30, 500, Math.PI, 50, WALLS);
    expect(hit).not.toBeNull();
    expect(hit?.side).toBe('left');
    expect(hit?.x).toBe(10);
    expect(hit?.travelled).toBeCloseTo(20);
  });
  it('ignores a step that stays inside or moves inward', () => {
    expect(wallCrossing(300, 500, Math.PI, 50, WALLS)).toBeNull();
    expect(wallCrossing(10, 500, 0, 50, WALLS)).toBeNull();
    expect(wallCrossing(300, 500, -Math.PI / 2, 900, WALLS)).toBeNull(); // straight up: the ceiling is no wall
  });
  it('turns the sideways part round and keeps the up-down part and the speed', () => {
    const a = Math.PI + 0.6;
    const r = reflectSide(a);
    expect(Math.cos(r)).toBeCloseTo(-Math.cos(a));
    expect(Math.sin(r)).toBeCloseTo(Math.sin(a));
    expect(Math.hypot(Math.cos(r), Math.sin(r))).toBeCloseTo(1);
  });
  it('carries a bounced bomb on into the field', () => {
    expect(carryAfter(30, 20, 720)).toBeCloseTo(720 * WALL.carryShare);
    expect(carryAfter(2000, 20, 720)).toBe(1980);
    expect(carryAfter(0, 0, 200)).toBe(WALL.carryMinPx);
    expect(carryAfter(0, 0, 5000)).toBe(WALL.carryMaxPx);
  });
});

describe('bounceOffWalls', () => {
  it('puts the bomb on the wall, turns it inward and counts the bounce', () => {
    const b = bolt({ x: 20, angle: Math.PI - 0.5 });
    expect(bounceOffWalls(b, 60, WALLS, 720)).toBe('left');
    expect(b.x).toBe(10);
    expect(Math.cos(b.angle)).toBeGreaterThan(0);
    expect(b.walls).toBe(1);
    expect(b.left).toBeGreaterThanOrEqual(WALL.carryMinPx);
  });
  it('bounces off the right wall too', () => {
    const b = bolt({ x: 700, angle: -0.4 });
    expect(bounceOffWalls(b, 60, WALLS, 720)).toBe('right');
    expect(Math.cos(b.angle)).toBeLessThan(0);
  });
  it('stops at its allowance: once plain, twice bouncy', () => {
    const b = bolt({ x: 20, angle: Math.PI, walls: 1, wallMax: 1 });
    expect(bounceOffWalls(b, 60, WALLS, 720)).toBeNull();
    const c = bolt({ x: 20, angle: Math.PI, walls: 1, wallMax: 2 });
    expect(bounceOffWalls(c, 60, WALLS, 720)).toBe('left');
  });
  it('never touches pierces or ricochet hops', () => {
    const b = { ...bolt({ x: 20, angle: Math.PI }), pierce: 2, ricochets: 1 };
    bounceOffWalls(b, 60, WALLS, 720);
    expect(b.pierce).toBe(2);
    expect(b.ricochets).toBe(1);
  });
  it('does not bounce on a step shorter than the way left to the wall', () => {
    const b = bolt({ x: 40, angle: Math.PI, left: 5 });
    expect(bounceOffWalls(b, 60, WALLS, 720)).toBeNull();
  });
});

describe('which bombs bounce', () => {
  it('gives one bounce to a plain launcher, two to a bouncer or the ricochet power, none to a fixed aim', () => {
    expect(wallMaxFor('bomb', false, false, true)).toBe(1);
    expect(wallMaxFor('bouncer', false, false, true)).toBe(2);
    expect(wallMaxFor('triple', true, false, true)).toBe(2);
    expect(wallMaxFor('bouncer', true, true, true)).toBe(0);
    expect(wallMaxFor('bomb', false, false, false)).toBe(0); // the kill switch
  });
  it('skips payloads that handle their own flight', () => {
    expect(skipsWalls(bolt())).toBe(false);
    for (const o of [
      { fixed: true },
      { cageOnly: true },
      { bounce: {} },
      { path: {} },
      { roll: {} },
      { burrow: {} },
      { stick: {} },
      { landing: {} },
      { seek: {} },
      { mega: true },
      { over: 120 },
      { held: {} },
    ])
      expect(skipsWalls(bolt(o as Partial<WallBolt>))).toBe(true);
    expect(skipsWalls(bolt({ over: null }))).toBe(false);
  });
});

describe('bank shots', () => {
  const target: Hittable = { x: 0, y: 0, r: 30, id: 1, kind: 'target', ref: null };
  const b = (walls: number): Bolt => ({ walls }) as unknown as Bolt;
  it('pays only for a bounced bomb on a creature, never a boss or a fixture', () => {
    const l = new BankLedger();
    expect(isBankShot(b(0), target, false, 'w', l)).toBe(false);
    expect(isBankShot(b(1), { ...target, kind: 'cage' }, false, 'w', l)).toBe(false);
    expect(isBankShot(b(1), target, true, 'w', l)).toBe(false);
    expect(isBankShot(b(1), target, false, 'w', l)).toBe(true);
  });
  it('caps the bonus at bankCapPerWave a wave, starting again next wave', () => {
    const l = new BankLedger();
    let paid = 0;
    for (let i = 0; i < 20; i++) if (isBankShot(b(1), target, false, 'wave-1', l)) paid++;
    expect(paid).toBe(WALL.bankCapPerWave);
    expect(isBankShot(b(1), target, false, 'wave-2', l)).toBe(true);
  });
  it('keys the cap on the place, the boss tries and the wave', () => {
    const s = { bossTries: 0, waveInRound: 2, wavesCleared: 1 };
    expect(waveKey('garden', s)).not.toBe(waveKey('garden', { ...s, waveInRound: 3 }));
    expect(waveKey('garden', s)).not.toBe(waveKey('kitchen', s));
  });
  it('adds at most a small share to a wave even if every pop were a bank shot (the pop model)', () => {
    // Each pop pays one unit; the bonus is (mul - 1) a pop for at most the cap's pops.
    const extraUnits = WALL.bankCapPerWave * (WALL.bankPayMul - 1);
    for (const place of ['garden', 'kitchen']) {
      for (let w = 1; w <= 5; w++) {
        const quota = quotaFor(w, 0, themeFor(place, w, 0));
        // Never more than half a wave's pop pay again, and never more than 1.5 pops' worth.
        expect(extraUnits / quota).toBeLessThanOrEqual(0.5);
        expect(extraUnits).toBeLessThanOrEqual(1.5);
      }
    }
  });
});

describe('teaching trail', () => {
  it('lays dots evenly up to the end and at most the pool', () => {
    const d = trailDots(0, 0, 300, 0, 30, 100);
    expect(d.length).toBe(10);
    expect(d[d.length - 1]).toEqual({ x: 300, y: 0 });
    expect(trailDots(0, 0, 3000, 0, 30, 18).length).toBe(18);
    expect(trailDots(0, 0, 10, 0, 0, 10)).toEqual([]);
  });
});
