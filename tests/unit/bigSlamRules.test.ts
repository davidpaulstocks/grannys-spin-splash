import { describe, expect, it } from 'vitest';

import { giantHits, shoveFor, surpriseHits, bigSlamOn } from '../../src/scenes/carnival/bigslam/bigSlamRules';

describe('big slam hit counts', () => {
  it('a big surprise takes 2 or 3 splashes, fewer with a strong blaster, never under 2', () => {
    for (let r = 0; r <= 1; r += 0.1) {
      for (let cut = 0; cut <= 3; cut++) {
        const n = surpriseHits(r, cut);
        expect(n).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(3);
      }
    }
    expect(surpriseHits(0.5, 0)).toBe(3);
    expect(surpriseHits(0.5, 1)).toBe(2);
  });
  it('a giant is held to 3, 2 with a strong blaster; a one-hit thing stays one', () => {
    expect(giantHits(4, 0)).toBe(3);
    expect(giantHits(4, 1)).toBe(2);
    expect(giantHits(2, 0)).toBe(2);
    expect(giantHits(1, 0)).toBe(1);
    expect(giantHits(32, 2)).toBe(2);
  });
  it('a splash shoves it forward', () => {
    expect(shoveFor('bounce')).toBeGreaterThan(0);
    expect(shoveFor('block')).toBeGreaterThan(0);
  });
  it('the switch reads ?bigslam=0 only where test links work', () => {
    expect(bigSlamOn('?bigslam=0', true)).toBe(false);
    expect(bigSlamOn('?bigslam=0', false)).toBe(true);
    expect(bigSlamOn('', true)).toBe(true);
  });
});
