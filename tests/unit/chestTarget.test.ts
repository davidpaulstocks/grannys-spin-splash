import { describe, expect, it } from 'vitest';

import { CLARITY_FEATURES, LEDGE } from '../../src/scenes/carnival/clarity/clarity.data';
import { clarityFor } from '../../src/scenes/carnival/clarity/clarityFlag';
import { chestGlow, chestReady, crack } from '../../src/scenes/carnival/clarity/propRules';

describe('the chest as a target', () => {
  it('cracks open on its last hit and never counts past it', () => {
    expect(crack(0)).toEqual({ hits: 0, open: false });
    expect(crack(LEDGE.hits - 1).open).toBe(false);
    expect(crack(LEDGE.hits).open).toBe(true);
    expect(crack(LEDGE.hits + 4).hits).toBe(LEDGE.hits);
    expect(crack(-2).hits).toBe(0);
  });
  it('is hittable only while it stands, shown and the stage is open', () => {
    expect(chestReady('up', 1, true)).toBe(true);
    expect(chestReady('up', 0.4, true)).toBe(false);
    expect(chestReady('up', 1, false)).toBe(false);
    for (const s of ['fall', 'rattle', 'open', 'gone']) expect(chestReady(s, 1, true)).toBe(false);
  });
  it('glows always, and keener with each hit', () => {
    for (let t = 0; t < 2000; t += 100) expect(chestGlow(t, 0)).toBeGreaterThan(0.3);
    expect(chestGlow(300, 2)).toBeGreaterThan(chestGlow(300, 0));
    expect(chestGlow(300, 9)).toBeLessThanOrEqual(1);
  });
  it('has its own kill switch, `?chest=0`, and stands in the open', () => {
    expect(CLARITY_FEATURES.chest).toBe(true);
    expect(clarityFor('garden', '', true).has('chest')).toBe(true);
    expect(clarityFor('garden', '?chest=0', true).has('chest')).toBe(false);
    expect(clarityFor('garden', '?chest=0', true).has('ledge')).toBe(true);
    expect(LEDGE.hits).toBeGreaterThanOrEqual(2);
  });
});
