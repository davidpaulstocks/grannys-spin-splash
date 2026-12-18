import { describe, expect, it } from 'vitest';

import { BLASTER_PAUSE_MS } from '../../src/scenes/concert/blasterPause.data';
import { pauseLeftMs, prizeBlasterWaitMs } from '../../src/scenes/concert/blasterPause';
import { BLASTER_PAUSE_S } from '../../src/scenes/concert/concertEconomy.data';

describe('blaster pause', () => {
  it("is the economy model's 60 seconds", () => {
    expect(BLASTER_PAUSE_S).toBe(60);
    expect(BLASTER_PAUSE_MS).toBe(60_000);
    expect(pauseLeftMs(0)).toBe(60_000);
  });
  it('makes a prize blaster wait out the pause, and never delays other prizes', () => {
    expect(prizeBlasterWaitMs(true, 20_000)).toBe(40_000);
    expect(prizeBlasterWaitMs(true, null)).toBe(0);
    expect(prizeBlasterWaitMs(true, 61_000)).toBe(0);
    expect(prizeBlasterWaitMs(false, 1_000)).toBe(0);
  });
});

import { liveWeight } from '../../src/scenes/concert/concertEconomy';
import { STACK_CAP } from '../../src/scenes/concert/concertEconomy.data';

describe('live stack cap', () => {
  it('never lets variant times coin scale pass the cap', () => {
    expect(liveWeight(5, 3) * 3).toBeLessThanOrEqual(STACK_CAP);
    expect(liveWeight(5, 1)).toBe(5);
    expect(liveWeight(1, 1.5)).toBe(1);
    expect(liveWeight(5, 4) * 4).toBeCloseTo(STACK_CAP);
  });
});

import { CONCERT_GROOVE_CAP, MIDDLING_GROOVE } from '../../src/scenes/concert/concertEconomy.data';

describe('groove cap', () => {
  it('sits above the model groove and below the live maximum', () => {
    expect(CONCERT_GROOVE_CAP).toBeGreaterThan(MIDDLING_GROOVE);
    expect(CONCERT_GROOVE_CAP).toBeLessThan(5);
  });
});
