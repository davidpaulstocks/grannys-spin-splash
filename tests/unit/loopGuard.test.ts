import { describe, expect, it, vi } from 'vitest';

import { describeError, guardLoop } from '../../src/systems/loopGuard';

describe('the loop guard', () => {
  it('names an error in one short line with where it came from', () => {
    const error = new TypeError("Cannot read properties of undefined (reading 'x')");
    error.stack = `TypeError: boom\n    at bankGig (https://example.test/assets/index-abc.js:10:5)\n    at later`;
    const line = describeError(error);
    expect(line.startsWith("TypeError: Cannot read properties of undefined (reading 'x') @ ")).toBe(
      true,
    );
    expect(line).toContain('bankGig');
    expect(line.length).toBeLessThanOrEqual(110);
    expect(describeError('plain')).toBe('plain');
  });

  it('lets the next frame run after one that throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let frames = 0;
    const loop = {
      step: (time: number): void => {
        frames++;
        if (time === 1) throw new Error('bad frame');
      },
      raf: { isRunning: true, callback: (_time: number): void => undefined },
    };
    const game = { loop, scene: { getScenes: () => [] } };
    guardLoop(game as never);
    expect(() => loop.step(1)).not.toThrow();
    loop.raf.callback(2);
    expect(frames).toBe(2);
  });
});
