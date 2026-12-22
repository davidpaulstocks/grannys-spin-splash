import { describe, expect, it } from 'vitest';

import { EXIT_MIN_RUN_MS } from '../../src/scenes/carnival/exit/exit.data';
import {
  completedWithin,
  exitSide,
  shouldBringForward,
} from '../../src/scenes/carnival/exit/exitRules';

const frame = { left: 0, right: 1280, top: 0, bottom: 720 };

describe('exit intent', () => {
  it('finds the edge a pointer left by', () => {
    expect(exitSide(600, 2, frame)).toBe('top');
    expect(exitSide(1, 300, frame)).toBe('left');
    expect(exitSide(1279, 300, frame)).toBe('right');
    expect(exitSide(600, 719, frame)).toBe('bottom');
  });

  it('fires through the top or left, after enough play, once', () => {
    expect(shouldBringForward('top', EXIT_MIN_RUN_MS, false)).toBe(true);
    expect(shouldBringForward('left', EXIT_MIN_RUN_MS + 1, false)).toBe(true);
    expect(shouldBringForward('top', EXIT_MIN_RUN_MS - 1, false)).toBe(false);
    expect(shouldBringForward('right', EXIT_MIN_RUN_MS, false)).toBe(false);
    expect(shouldBringForward('bottom', EXIT_MIN_RUN_MS, false)).toBe(false);
    expect(shouldBringForward('top', EXIT_MIN_RUN_MS, true)).toBe(false);
  });

  it('completes only with a shot inside the window', () => {
    expect(completedWithin(1000, 3000, 5000)).toBe(true);
    expect(completedWithin(1000, 6001, 5000)).toBe(false);
    expect(completedWithin(1000, null, 5000)).toBe(false);
  });
});
