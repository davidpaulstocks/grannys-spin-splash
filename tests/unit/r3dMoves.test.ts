import { Matrix4 } from 'three';
import { describe, expect, it } from 'vitest';

import { HOLDS } from '../../src/r3d/launcher/hand.data';
import { handsGeometry } from '../../src/r3d/launcher/launcherGeo';
import { carried, moveMatrix, partCalled, type MoveKind } from '../../src/r3d/launcher/moves';
import { MOVE } from '../../src/r3d/launcher/moves.data';

const KINDS = Object.keys(MOVE) as MoveKind[];
const part = (kind: string) => {
  const p = partCalled(`mv_${kind}`, () => ({ x: 0, y: 0.6, z: 0 }));
  if (!p) throw new Error(kind);
  return p;
};
const AT = { x: 0.1, y: 1, z: 0 };
const REST = { pull: 0, loosedMs: null, nowMs: 0 };

describe('the working parts of a launcher', () => {
  it('are read from their names', () => {
    expect(partCalled('body', () => AT)).toBeNull();
    expect(part('flapl_tie')).toMatchObject({ kind: 'flapl', tie: true, seat: false });
    expect(part('ride_seat')).toMatchObject({ kind: 'ride', seat: true });
    expect(() => part('jump')).toThrow('no such move');
  });

  it.each(KINDS)('stand still at rest and work at a full pull: %s', (kind) => {
    const still = carried(AT, moveMatrix(part(kind), REST, new Matrix4()));
    expect(Math.hypot(still.x - AT.x, still.y - AT.y, still.z - AT.z)).toBeLessThan(1e-6);
    const drawn = carried(AT, moveMatrix(part(kind), { ...REST, pull: 1 }, new Matrix4()));
    expect(Math.hypot(drawn.x - AT.x, drawn.y - AT.y, drawn.z - AT.z)).toBeGreaterThan(0.004);
  });

  it('whip past rest after a release and settle', () => {
    const y = (ms: number) =>
      carried(AT, moveMatrix(part('ride'), { pull: 0, loosedMs: ms, nowMs: 0 }, new Matrix4())).y;
    expect(y(0)).toBeLessThan(0.9);
    expect(y(115)).toBeGreaterThan(1);
    expect(y(900)).toBeCloseTo(1, 3);
  });

  it('keep a cup on top of its spring', () => {
    const drive = { ...REST, pull: 1 };
    const top = { x: 0, y: 1, z: 0 };
    const spring = carried(top, moveMatrix(part('squash'), drive, new Matrix4()));
    const cup = carried(top, moveMatrix(part('ride'), drive, new Matrix4()));
    expect(cup.y).toBeCloseTo(spring.y, 2);
  });
});

describe('the hands', () => {
  it.each(Object.keys(HOLDS) as (keyof typeof HOLDS)[])('hold a launcher: %s', (style) => {
    const g = handsGeometry({
      style,
      left: { x: -0.05, y: 0.3, z: 0 },
      right: { x: 0.05, y: 0.3, z: 0 },
      girth: 0.12,
    });
    expect([...g.getAttribute('position').array].every(Number.isFinite)).toBe(true);
    expect((g.index?.count ?? 0) / 3).toBeLessThan(2400);
  });
});
