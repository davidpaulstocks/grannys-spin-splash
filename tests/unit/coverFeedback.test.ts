import { describe, expect, it } from 'vitest';

import { coverBoard } from '../../src/r3d/diorama/cover/CoverState';
import { MID } from '../../src/r3d/project';
import { blockedAt, isHiding, setHiding } from '../../src/scenes/carnival/peek/coverFeedback';
import { firstHit } from '../../src/scenes/carnival/controls/boltSweep';
import { HIT_SHARE } from '../../src/scenes/carnival/carnival.data';
import type { Bolt, Hittable } from '../../src/scenes/carnival/controls/fire.types';

const cover = { id: 'bush', footX: 0, footY: 200, w: 200, h: 200, x: 0, y: 100, rx: 100, ry: 100 };

describe('cover feedback', () => {
  it('a landing under leaves with somebody behind them is blocked; empty leaves and open lawn are not', () => {
    coverBoard.covers = [cover as never];
    setHiding([]);
    expect(blockedAt(MID.x, MID.y + 150)).toBe(false);
    setHiding(['bush']);
    expect(isHiding('bush')).toBe(true);
    expect(blockedAt(MID.x, MID.y + 150)).toBe(true);
    expect(blockedAt(MID.x + 900, MID.y + 150)).toBe(false);
    setHiding([]);
    coverBoard.covers = [];
  });
});

describe('the hit test follows the drawn body', () => {
  const bolt = { hits: new Set<number>(), x: 0, y: 0 } as unknown as Bolt;
  const thing = (size: number): Hittable =>
    ({ id: 1, kind: 'target', x: 300, y: 0, r: size * HIT_SHARE, ref: null }) as Hittable;
  it('the drawn rim (0.5 of its size) is hit by a bomb with the usual reach', () => {
    const size = 100;
    const reach = 18 * 0.8;
    expect(HIT_SHARE).toBeGreaterThanOrEqual(0.48);
    const sideways = { ...bolt, x: 0, y: size * 0.5 + 1 } as Bolt;
    expect(firstHit(sideways, [thing(size)], 600, 0, reach, false)).not.toBeNull();
  });
  it('a long step is swept along its whole segment, so a fast bomb never tunnels through', () => {
    const hit = firstHit(bolt, [thing(60)], 900, 0, 4, false);
    expect(hit).not.toBeNull();
    expect(hit?.t).toBeCloseTo(300 / 900, 2);
  });
  it('a bomb passing well clear is a miss', () => {
    const far = { ...bolt, y: 200 } as Bolt;
    expect(firstHit(far, [thing(60)], 900, 0, 4, false)).toBeNull();
  });
});
