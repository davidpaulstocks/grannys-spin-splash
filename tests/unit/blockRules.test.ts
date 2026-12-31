import { describe, expect, it } from 'vitest';

import { BLOCK, CLANG } from '../../src/scenes/carnival/block/block.data';
import {
  bounceBack,
  shiverAt,
  streakVelocity,
  swell,
} from '../../src/scenes/carnival/block/blockRules';
import { BUZZ } from '../../src/scenes/carnival/feel/feel.data';

describe('a blocked throw', () => {
  it('swells, fades and is over', () => {
    const p = BLOCK.shield;
    expect(swell(0, p)).toEqual({ scale: p.from, alpha: 1 });
    const mid = swell(p.ms / 2, p);
    expect(mid?.scale).toBeGreaterThan(p.from);
    expect(mid?.scale).toBeLessThan(p.to);
    expect(mid?.alpha).toBeLessThan(1);
    expect(swell(p.ms, p)).toBeNull();
  });

  it('throws the water back the way it came', () => {
    const b = bounceBack(0.3, -1);
    expect(b.dy).toBeGreaterThan(0.8);
    expect(Math.hypot(b.dx, b.dy)).toBeCloseTo(1);
    expect(bounceBack(0, 0)).toEqual({ dx: 0, dy: 1 });
    const n = BLOCK.water.count;
    for (let i = 0; i < n; i++) expect(streakVelocity(i, n, 0, 1).vy).toBeGreaterThan(0);
  });

  it('shivers the shield and leaves it still', () => {
    const peak = Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(shiverAt(i * 4))));
    expect(peak).toBeGreaterThan(BLOCK.shiver.px * 0.5);
    expect(shiverAt(BLOCK.shiver.ms)).toBe(0);
    expect(shiverAt(Infinity)).toBe(0);
  });

  it('sounds and buzzes unlike a hit: high partials, two dry ticks', () => {
    expect(CLANG.baseHz).toBeGreaterThan(600);
    expect(CLANG.ping.hz).toBeGreaterThan(CLANG.baseHz * 3);
    expect(BUZZ.block).toHaveLength(3);
    expect(BUZZ.block).not.toEqual(BUZZ.burst);
  });
});
