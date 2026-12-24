import { describe, expect, it } from 'vitest';

import { guardPose } from '../../src/scenes/carnival/skill/guardPose';
import { mix, stickerSpring } from '../../src/scenes/carnival/progress/stickers/stickerRules';
import { STICKERS } from '../../src/scenes/carnival/progress/stickers/stickers.data';

const base = { wobble: 0, knock: 0, side: 1, r: 40 };

describe('the boss shield', () => {
  it('sits square on its held place while covering', () => {
    const p = guardPose({ ...base, shown: 1 });
    expect(p).toEqual({ dx: 0, dy: 0, rot: 0, scale: 1, alpha: 1 });
  });

  it('swings down and off to its side as it opens, and is still seen half way', () => {
    const half = guardPose({ ...base, shown: 0.5 });
    expect(half.dy).toBeGreaterThan(20);
    expect(half.dx).toBeGreaterThan(10);
    expect(half.rot).toBeGreaterThan(0.5);
    expect(half.alpha).toBe(1);
    const left = guardPose({ ...base, side: -1, shown: 0.5 });
    expect(left.dx).toBeLessThan(-10);
    expect(guardPose({ ...base, shown: 0 }).alpha).toBe(0);
  });

  it('a bounce squashes it, a strong throw knocks it aside', () => {
    expect(guardPose({ ...base, shown: 1, wobble: 1 }).scale).toBeLessThan(0.9);
    const k = guardPose({ ...base, shown: 1, knock: 1 });
    expect(k.dx).toBeGreaterThan(10);
    expect(k.rot).toBeGreaterThan(0.4);
  });
});

describe('the stickers', () => {
  it('spring in from small, overshoot, and settle exactly on their tilt', () => {
    const start = stickerSpring(0, 0.35, 0.09);
    expect(start.s).toBeCloseTo(0.35, 5);
    const end = stickerSpring(1, 0.35, 0.09);
    expect(end.s).toBeCloseTo(1, 5);
    expect(end.rot).toBeCloseTo(0.09, 5);
    let peak = 0;
    for (let k = 0; k <= 1; k += 0.02) peak = Math.max(peak, stickerSpring(k, 0.35, 0.09).s);
    expect(peak).toBeGreaterThan(1.05);
    expect(peak).toBeLessThan(1.4);
  });

  it('shout at most five letters plus "!" and no thumbs-up glove is left', () => {
    for (const s of Object.values(STICKERS)) {
      if (s.word) expect(s.word.replace('!', '').length).toBeLessThanOrEqual(5);
      expect(s.art).not.toBe('glove' as never);
    }
  });

  it('mixes a tint into cream', () => {
    expect(mix(0x000000, 0xffffff, 0.5)).toBe(0x808080);
    expect(mix(0xff6ba8, 0xff6ba8, 0.7)).toBe(0xff6ba8);
  });
});
