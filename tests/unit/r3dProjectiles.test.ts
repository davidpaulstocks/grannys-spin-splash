import { Scene, type BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';

import type { LauncherId } from '../../src/scenes/carnival/launchers/launcher.types';
import { ProjectileBatch } from '../../src/r3d/projectiles/ProjectileBatch';
import {
  BIT,
  PROJECTILES,
  PROJECTILE_BY_LAUNCHER,
} from '../../src/r3d/projectiles/projectile.data';
import { projectileFor } from '../../src/r3d/projectiles/projectileFor';
import {
  bitSize,
  burstBits,
  capsFor,
  pour,
  shed,
  stepBits,
  trailBit,
  wobbleAt,
  type Bit,
} from '../../src/r3d/projectiles/projectileRules';
import { buildProjectile } from '../../src/r3d/projectiles/projectileShapes';

const SPECS = Object.values(PROJECTILES);
const HERE = { x: 0, y: 0, z: 0 };
const VIEW = { width: 1280, height: 720 };
const half = () => 0.5;

/** Six times the volume a closed shape holds: under zero when its faces look inwards. */
function volume(g: BufferGeometry): number {
  const p = g.getAttribute('position');
  const ix = g.getIndex()?.array ?? [];
  let sum = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]].map(
      (v) => [p.getX(v ?? 0), p.getY(v ?? 0), p.getZ(v ?? 0)] as const,
    );
    if (!a || !b || !c) continue;
    sum +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) +
      a[1] * (b[2] * c[0] - b[0] * c[2]) +
      a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return sum;
}

describe('which shot', () => {
  it('has one for every launcher, and a different one for each of the first eight', () => {
    for (const id of Object.keys(PROJECTILE_BY_LAUNCHER) as LauncherId[])
      expect(projectileFor(id).spec).toBeDefined();
    const first: LauncherId[] = [
      'bomb',
      'rapid',
      'triple',
      'puddle',
      'lobber',
      'bouncer',
      'piercer',
      'wide',
    ];
    expect(new Set(first.map((id) => PROJECTILE_BY_LAUNCHER[id])).size).toBe(8);
  });
});

describe.each(SPECS)('the $id shape', (spec) => {
  it('is light, points up its flight and faces outwards', () => {
    const g = buildProjectile(spec.id);
    expect((g.getIndex()?.count ?? 0) / 3).toBeLessThanOrEqual(520);
    g.computeBoundingBox();
    expect(g.boundingBox?.max.y).toBeGreaterThan(0.9);
    expect(volume(g)).toBeGreaterThan(0);
    const n = g.getAttribute('normal');
    for (let i = 0; i < n.count; i++)
      expect(Math.hypot(n.getX(i), n.getY(i), n.getZ(i))).toBeCloseTo(1, 3);
  });
});

describe('the rules', () => {
  it('sheds by the distance flown, whatever the frame rate', () => {
    let carry = 0;
    let slow = 0;
    for (let i = 0; i < 60; i++) {
      const s = shed(carry, 10, 46);
      carry = s.carry;
      slow += s.n;
    }
    expect(slow).toBe(Math.floor(600 / 46));
    expect(shed(0, 5000, 46).n).toBe(BIT.mostAFrame);
    expect(shed(0, 5000, 46).carry).toBeLessThan(46);
  });

  it('wobbles without gaining volume', () => {
    for (const spec of SPECS)
      for (const age of [0, 0.07, 0.2, 1.3]) {
        const { along, across } = wobbleAt(spec, age, 1.2);
        expect(along * across * across).toBeCloseTo(1, 6);
        expect(along).toBeGreaterThan(0.9);
      }
  });

  it('keeps the newest bits when the pool is full', () => {
    const pool: Bit[] = [];
    const spec = PROJECTILES.water_planet;
    const old = burstBits(spec, HERE, 20, half);
    pour(pool, old, 24);
    const fresh = burstBits(spec, HERE, 20, half);
    pour(pool, fresh, 24);
    expect(pool).toHaveLength(24);
    expect(pool.slice(-fresh.length)).toEqual(fresh);
  });

  it('shrinks a bit to nothing and lets it go within its life', () => {
    for (const spec of SPECS) {
      const pool = [
        trailBit(spec, HERE, 20, { x: 0, y: 900, z: 0 }, 0, half),
        ...burstBits(spec, HERE, 20, half),
      ];
      const first = pool[0] as Bit;
      let last = Infinity;
      for (let t = 0; t < 0.6; t += 1 / 60) {
        const now = bitSize(first);
        expect(now).toBeLessThanOrEqual(last);
        last = now;
        stepBits(pool, spec.gravity, 1 / 60);
      }
      expect(pool).toHaveLength(0);
    }
  });
});

describe('a batch', () => {
  it.each([
    [false, 120],
    [true, 60],
  ])('low power %s never draws more than %i instances', (low, cap) => {
    expect(capsFor(low).shots * 2 + capsFor(low).bits).toBeLessThanOrEqual(cap);
    const scene = new Scene();
    const batch = new ProjectileBatch(PROJECTILES.water_planet, scene, low, half);
    for (let f = 0; f < 40; f++) {
      batch.begin(1 / 60, VIEW);
      for (let id = 0; id < 40; id++)
        batch.shot({ id, at: { x: id, y: f * 20, z: 0 }, r: 20, dir: { x: 0, y: 1, z: 0 } });
      batch.land(100 + f, HERE, 20);
      expect(batch.end()).toBe(true);
      expect(batch.drawn).toBeLessThanOrEqual(cap);
    }
    batch.destroy();
    expect(scene.children).toHaveLength(0);
  });

  it('rests once the last bit has gone', () => {
    const batch = new ProjectileBatch(PROJECTILES.jelly, new Scene(), false, half);
    batch.begin(1 / 60, VIEW);
    batch.land(1, HERE, 20);
    expect(batch.end()).toBe(true);
    batch.begin(1, VIEW);
    expect(batch.end()).toBe(false);
    batch.destroy();
  });
});
