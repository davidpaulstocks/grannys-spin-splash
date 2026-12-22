import { describe, expect, it } from 'vitest';

import { cagePull, CAGE_CONE_RAD } from '../../src/scenes/carnival/controls/slingRules';
import { missileCost, foldLoss } from '../../src/scenes/carnival/missileRules';
import { defeatLook, exitFor, DEFEAT } from '../../src/scenes/carnival/bossDefeatRules';

const origin = { x: 0, y: 0 };
const cage = { x: 0, y: -500, r: 60, reach: 130 };

describe('cage snap', () => {
  it('turns a line passing within reach onto the cage centre', () => {
    const a = cagePull(origin, -Math.PI / 2 + 0.2, cage, []);
    expect(a).toBeCloseTo(-Math.PI / 2, 5);
  });
  it('turns a line inside the cone even when it passes wide at long range', () => {
    const a = cagePull(
      { x: 0, y: 0 },
      -Math.PI / 2 + CAGE_CONE_RAD * 0.9,
      { ...cage, y: -900 },
      [],
    );
    expect(a).toBeCloseTo(-Math.PI / 2, 5);
  });
  it('the final padlock ignores things standing on the line; a plain lock does not', () => {
    const blocker = [{ id: 1, t: { x: 0, y: -250, r: 80 } }];
    expect(cagePull(origin, -Math.PI / 2, { ...cage, final: true }, blocker)).toBeCloseTo(
      -Math.PI / 2,
      5,
    );
    expect(cagePull(origin, -Math.PI / 2, cage, blocker)).toBeNull();
  });
  it('leaves a line far off the cage alone', () => {
    expect(cagePull(origin, -Math.PI / 2 + 1, cage, [])).toBeNull();
  });
});

describe('missile cost and defeat', () => {
  it('caps the loss at a share with a floor, never more than carried', () => {
    expect(missileCost(10000, 0.03, 20)).toBe(300);
    expect(missileCost(100, 0.03, 20)).toBe(20);
    expect(missileCost(5, 0.03, 20)).toBe(5);
    expect(missileCost(0, 0.03, 20)).toBe(0);
  });
  it('folds losses inside the window', () => {
    expect(foldLoss(20, 100, 30, 900)).toBe(50);
    expect(foldLoss(20, 2000, 30, 900)).toBe(30);
  });
  it('picks an exit per archetype and ends gone', () => {
    expect(exitFor('sprinkler')).toBe('poof');
    expect(defeatLook(DEFEAT.totalMs, 'fall', 800).alpha).toBeLessThanOrEqual(1);
  });
});
