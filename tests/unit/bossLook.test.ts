import { describe, expect, it } from 'vitest';

import { bossModelId, joltRoll } from '../../src/r3d/creatures/bossLook';
import { BOSSLOOK, BOSSLOOK_ON } from '../../src/r3d/creatures/bossLook.data';
import { CREATURES } from '../../src/r3d/creatures/cast.data';
import { poseFor } from '../../src/r3d/creatures/creaturePose';
import { readKey } from '../../src/r3d/creatures/pictures';
import { LOOKS, WASHES } from '../../src/r3d/paint/paint.data';

const still = { vx: 0, vy: 0, ageS: 0.4, phase: 0.2, aim: null, squash: 0, flungS: 0 };

describe('the scarecrow boss look', () => {
  it('is on, and the switch picks the first model back', () => {
    expect(BOSSLOOK_ON).toBe(true);
    expect(bossModelId(true)).toBe('crow_bar');
    expect(bossModelId(false)).toBe('crow_bar_v1');
  });

  it('reads the villain pictures as the smooth model while it is on', () => {
    expect(readKey('visitor_crow_bar_idle')).toMatchObject({ id: 'crow_bar', face: 'ok' });
  });

  it('wears the soft straw wash, a bolder line and a post sway; the first model keeps the plain look', () => {
    expect(CREATURES.crow_bar.look).toBe('straw');
    expect(LOOKS.straw).toBeGreaterThan(1);
    expect(WASHES.straw.length).toBeGreaterThanOrEqual(5);
    expect(CREATURES.crow_bar.ink).toBe(BOSSLOOK.ink);
    expect(CREATURES.crow_bar_v1.look).toBe('plain');
    expect(CREATURES.crow_bar_v1.ink).toBeUndefined();
  });

  it('sways wider at rest than the small ones, and a hit rocks him then settles', () => {
    const calm = poseFor(CREATURES.crow_bar, { ...still, ageS: 1.2 }, 0);
    expect(Math.abs(calm.roll)).toBeLessThanOrEqual(BOSSLOOK.idle.sway + 1e-9);
    expect(Math.abs(joltRoll(0, 0.1, BOSSLOOK.jolt.hz, BOSSLOOK.jolt.roll))).toBe(0);
    expect(Math.abs(joltRoll(1, 0.045, 5.5, 0.13))).toBeGreaterThan(0.05);
    expect(Math.abs(joltRoll(0.2, 0.045, 5.5, 0.13))).toBeLessThan(
      Math.abs(joltRoll(1, 0.045, 5.5, 0.13)),
    );
    expect(joltRoll(5, 0.045, 5.5, 0.13)).toBeCloseTo(joltRoll(1, 0.045, 5.5, 0.13));
  });
});
