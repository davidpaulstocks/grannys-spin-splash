import { describe, expect, it } from 'vitest';

import { RIG_MAX_TURN, muzzlePoint, rigKindFor, rigTurn } from '../../src/scenes/show/rig/rigRules';

describe('barrel view rules', () => {
  it('picks a picture by rarity', () => {
    expect(rigKindFor('common')).toBe('pistol');
    expect(rigKindFor('epic')).toBe('soaker');
    expect(rigKindFor('mythic')).toBe('cannon');
  });
  it('turns toward the aim but never too far', () => {
    expect(rigTurn(0, 500)).toBe(0);
    expect(rigTurn(200, 500)).toBeGreaterThan(0);
    expect(rigTurn(-5000, 10)).toBe(-RIG_MAX_TURN);
  });
  it('puts the muzzle at the top of the picture when straight', () => {
    const m = muzzlePoint({ x: 100, y: 700 }, 200, 300, { x: 0.5, y: 0 }, 0);
    expect(m.x).toBeCloseTo(100);
    expect(m.y).toBeCloseTo(400);
  });
});
