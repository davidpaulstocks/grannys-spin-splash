import { describe, expect, it } from 'vitest';
import { turnPlan } from '../../src/scenes/carnival/sceneGuardRules';

describe('a hidden tab', () => {
  it('a collapsed frame is not a turned phone', () => {
    expect(turnPlan(true, 328, 1, 'play')).toBe('none');
  });
});

describe('a phone turned during a win', () => {
  it('waits for the next world from the killing blow on, though the round is still in play', () => {
    expect(turnPlan(true, 1280, 720, 'play')).toBe('restart');
    expect(turnPlan(true, 1280, 720, 'play', true)).toBe('wait');
    expect(turnPlan(true, 1280, 720, 'results', true)).toBe('wait');
    expect(turnPlan(true, 720, 1280, 'play', true)).toBe('none');
  });
});
