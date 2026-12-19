import { describe, expect, it } from 'vitest';

import { retryDelayMs, retryQuietly } from '../../src/audio/orchestra/sampleRetry';

describe('sample retries', () => {
  it('waits longer each time and then stops', () => {
    expect(retryDelayMs(0)).toBe(4000);
    expect(retryDelayMs(1)).toBeGreaterThan(retryDelayMs(0) ?? 0);
    expect(retryDelayMs(3)).toBeNull();
  });

  it('retries a band on the 4, 12, 36 s schedule until it loads', async () => {
    const waits: number[] = [];
    let calls = 0;
    await retryQuietly(
      async () => {
        calls++;
        if (calls < 3) throw new Error('Failed to fetch');
      },
      () => undefined,
      async (ms) => void waits.push(ms),
    );
    expect(waits).toEqual([4000, 12000, 36000].slice(0, 3));
    expect(calls).toBe(3);
  });

  it('gives up with the last error after the schedule', async () => {
    let heard: unknown = null;
    await retryQuietly(
      async () => {
        throw new Error('nope');
      },
      (e) => (heard = e),
      async () => undefined,
    );
    expect((heard as Error).message).toBe('nope');
  });
});
