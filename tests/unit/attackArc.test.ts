import { describe, expect, it } from 'vitest';

import { ARC, arcPoint, dotLook } from '../../src/scenes/carnival/bosshit/attackArcRules';

describe('attack arc', () => {
  it('runs from the boss to the ring and bows upward', () => {
    const a = { x: 100, y: 100 };
    const b = { x: 300, y: 600 };
    expect(arcPoint(a, b, 0)).toEqual(a);
    expect(arcPoint(a, b, 1)).toEqual(b);
    const mid = arcPoint(a, b, 0.5);
    expect(mid.y).toBeLessThan(350);
  });
  it('grows and brightens toward the landing', () => {
    const near = dotLook(0, ARC.dots, 0.9, 1);
    const far = dotLook(0, ARC.dots, 0.1, 1);
    expect(near.scale).toBeGreaterThan(far.scale);
  });
});
