import { describe, expect, it } from 'vitest';
import { turnPlan } from '../../src/scenes/carnival/sceneGuardRules';

describe('a hidden tab', () => {
  it('a collapsed frame is not a turned phone', () => {
    expect(turnPlan(true, 328, 1, 'play')).toBe('none');
  });
});
