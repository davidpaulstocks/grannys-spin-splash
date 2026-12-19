import { describe, expect, it } from 'vitest';

import { finiteTime, safeStopTime, stopSafely, MIN_SOUND_SECONDS } from '../../src/audio/safeTime';

describe('safe audio times', () => {
  it('turns negative and non-finite times into usable ones', () => {
    expect(finiteTime(-1)).toBe(0);
    expect(finiteTime(Number.NaN, 2)).toBe(2);
    expect(finiteTime(Number.POSITIVE_INFINITY)).toBe(0);
    expect(finiteTime(3.5)).toBe(3.5);
  });

  it('never stops before the start, and never at a bad time', () => {
    expect(safeStopTime(2, 1)).toBeCloseTo(2 + MIN_SOUND_SECONDS);
    expect(safeStopTime(2, Number.NaN)).toBeCloseTo(2 + MIN_SOUND_SECONDS);
    expect(safeStopTime(-5, -1)).toBeCloseTo(MIN_SOUND_SECONDS);
    expect(safeStopTime(1, 4)).toBe(4);
  });

  it('stopSafely passes a valid time and swallows a refusal', () => {
    const seen: number[] = [];
    stopSafely({ stop: (t) => void seen.push(t ?? -1) }, 1, Number.NaN);
    expect(seen[0]).toBeGreaterThan(1);
    expect(() =>
      stopSafely(
        {
          stop: () => {
            throw new RangeError('bad');
          },
        },
        0,
        1,
      ),
    ).not.toThrow();
  });
});
