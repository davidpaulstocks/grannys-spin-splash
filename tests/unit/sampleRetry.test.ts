import { describe, expect, it } from 'vitest';

import { retryDelayMs } from '../../src/audio/orchestra/sampleRetry';

describe('sample retries', () => {
  it('waits longer each time and then stops', () => {
    expect(retryDelayMs(0)).toBe(4000);
    expect(retryDelayMs(1)).toBeGreaterThan(retryDelayMs(0) ?? 0);
    expect(retryDelayMs(3)).toBeNull();
  });
});
