import { describe, expect, it } from 'vitest';

import {
  PRIZE_CAPTURE,
  prizeAt,
  resolveTapAim,
  type AimEntry,
} from '../../src/scenes/carnival/controls/aimRules';
import { boltSkips } from '../../src/scenes/carnival/controls/boltFilter';
import type { Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { lockForPoint, lockSet } from '../../src/scenes/carnival/controls/lock/lockRules';
import { assistLine, snapLanding } from '../../src/scenes/carnival/controls/slingRules';

const enemy = (id: number, x: number, y: number): AimEntry => ({
  id,
  t: { x, y, r: 40, body: 50 },
});
const heart = (id: number, x: number, y: number): AimEntry => ({
  id,
  t: { x, y, r: 30, fixed: true, prize: true },
});

describe('a prize (heart) wins the aim over a creature nearby', () => {
  const h = heart(-8100, 200, 200);
  const e = enemy(1, 215, 205); // nearer the aim point than the heart's centre

  it('prizeAt finds a heart within its widened capture circle', () => {
    const edge = 30 * PRIZE_CAPTURE - 1;
    expect(prizeAt(200 + edge, 200, [e, h])?.id).toBe(-8100);
    expect(prizeAt(200 + 30 * PRIZE_CAPTURE + 5, 200, [e, h])).toBeNull();
  });

  it('a tap that is on both is put on the heart, fixed, bolt limited to it', () => {
    const r = resolveTapAim(212, 203, [e, h], { first: false, strength: 1, touch: false });
    expect(r).toMatchObject({ x: 200, y: 200, fixed: true, prizeId: -8100 });
  });

  it('the very first shot also prefers the heart to the nearest creature', () => {
    const r = resolveTapAim(212, 203, [e, h], { first: true, strength: 1, touch: false });
    expect(r.prizeId).toBe(-8100);
  });

  it('a tap far from any heart still goes to the creature as before', () => {
    const r = resolveTapAim(400, 400, [e, h], { first: true, strength: 1, touch: false });
    expect(r.prizeId).toBeUndefined();
    expect(r.x).toBe(215);
  });

  it('a sling landing snaps to the heart, not the nearer creature', () => {
    expect(snapLanding({ x: 212, y: 203 }, [e, h])?.id).toBe(-8100);
  });

  it('a line that runs through the heart is aimed at it though a creature is nearer the line', () => {
    const origin = { x: 200, y: 600 };
    const line = assistLine(origin, -Math.PI / 2, [enemy(1, 205, 380), h], {
      first: false,
      strength: 1,
      forgiving: false,
    });
    expect(line.entry?.id).toBe(-8100);
    expect(line.fixed).toBe(true);
  });

  it('the stick and flick lock goes to the heart', () => {
    expect(lockForPoint({ x: 212, y: 203 }, [e, h]).map((l) => l.id)).toEqual([-8100]);
  });
});

describe('lock set keeps the heart', () => {
  const h = heart(-8100, 200, 200);

  it('a fixed prize is bracketed (a plain fixture is not)', () => {
    const prop: AimEntry = { id: 5, t: { x: 0, y: 0, r: 20, fixed: true } };
    expect(lockSet(h, [], [h, prop]).map((l) => l.id)).toEqual([-8100]);
    expect(lockSet(prop, [], [prop])).toEqual([]);
  });

  it('a fan locks the heart as well, first, and the cap never drops it', () => {
    const es = [enemy(1, 500, 100), enemy(2, 600, 100), enemy(3, 700, 100)];
    const out = lockSet(
      es[0] ?? null,
      [
        { x: 600, y: 100 },
        { x: 700, y: 100 },
        { x: 200, y: 200 },
      ],
      [...es, h],
    );
    expect(out).toHaveLength(3);
    expect(out[0]?.id).toBe(-8100);
  });
});

describe('a bolt locked on a prize meets only that prize', () => {
  const hit = (id: number, kind: Hittable['kind'] = 'target'): Hittable =>
    ({ id, kind, x: 0, y: 0, r: 10, ref: null }) as Hittable;

  it('skips creatures on the way, until the prize is hit', () => {
    const b = { cageOnly: false, onlyId: -8100 };
    expect(boltSkips(b, hit(1))).toBe(true);
    expect(boltSkips(b, hit(-8100, 'prop'))).toBe(false);
    expect(boltSkips({ cageOnly: false, onlyId: undefined }, hit(1))).toBe(false);
  });

  it('the cage rule is unchanged', () => {
    expect(boltSkips({ cageOnly: true }, hit(1))).toBe(true);
    expect(boltSkips({ cageOnly: true }, hit(2, 'cage'))).toBe(false);
  });
});
