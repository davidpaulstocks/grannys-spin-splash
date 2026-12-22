import { beforeEach, describe, expect, it } from 'vitest';

import { BALL_KNOCK_GAP_MS } from '../../src/scenes/carnival/props/props.data';
import {
  bestAfter,
  countShown,
  knock,
  newBall,
  segmentHitsCircle,
  stepBall,
} from '../../src/scenes/carnival/props/propRules';
import { SaveManager } from '../../src/systems/SaveManager';

const BOX = { left: 0, right: 1280, floor: 520, top: 70 };
const R = 42;

function settle(b: ReturnType<typeof newBall>): number | null {
  for (let i = 0; i < 2000; i++) {
    const done = stepBall(b, 1 / 60, BOX, R);
    if (done !== null) return done;
  }
  return null;
}

describe('the beach ball', () => {
  it('a bolt through it counts as a hit; one far away does not', () => {
    expect(segmentHitsCircle(0, 0, 100, 0, 50, 20, 30)).toBe(true);
    expect(segmentHitsCircle(0, 0, 100, 0, 50, 80, 30)).toBe(false);
  });

  it('a knock sends it up and a held stream counts one knock a beat', () => {
    const b = newBall(300, BOX.floor);
    expect(knock(b, -Math.PI / 2, 1, 1000)).toBe(true);
    expect(b.vy).toBeLessThan(0);
    expect(knock(b, -Math.PI / 2, 1, 1000 + BALL_KNOCK_GAP_MS - 10)).toBe(false);
    expect(knock(b, -Math.PI / 2, 1, 1000 + BALL_KNOCK_GAP_MS + 10)).toBe(true);
    expect(b.knocks).toBe(2);
  });

  it('the count shows only from the third consecutive hit', () => {
    expect(countShown(0)).toBe(false);
    expect(countShown(2)).toBe(false);
    expect(countShown(3)).toBe(true);
  });

  it('resets when the ball lands and reports the run', () => {
    const b = newBall(300, BOX.floor);
    let t = 0;
    for (let i = 0; i < 4; i++) {
      knock(b, -Math.PI / 2, 1, t);
      t += BALL_KNOCK_GAP_MS + 5;
    }
    expect(b.knocks).toBe(4);
    expect(settle(b)).toBe(4);
    expect(b.knocks).toBe(0);
    expect(b.up).toBe(false);
  });

  it('stays inside the stage', () => {
    const b = newBall(60, BOX.floor);
    knock(b, Math.PI, 3, 0);
    for (let i = 0; i < 120; i++) stepBall(b, 1 / 60, BOX, R);
    expect(b.x).toBeGreaterThanOrEqual(BOX.left + R);
  });

  it('keeps the best', () => {
    expect(bestAfter(5, 3)).toBe(5);
    expect(bestAfter(5, 8)).toBe(8);
  });
});

describe('the best is saved in one optional field', () => {
  beforeEach(() => localStorage.clear());

  it('an older save without it loads unchanged, and the field persists', () => {
    const m = new SaveManager();
    const save = m.load();
    expect(save.ballBest ?? 0).toBe(0);
    m.save({ ...save, ballBest: 9 });
    expect(new SaveManager().load().ballBest).toBe(9);
  });
});
