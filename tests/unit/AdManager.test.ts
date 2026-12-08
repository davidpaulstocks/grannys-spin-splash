/** AdManager unit tests — commercial-break run-cadence logic (story 6.5). */

import { describe, expect, it } from 'vitest';

import { AdManager } from '../../src/systems/AdManager';
import { MIN_MS_BEFORE_BREAK, MIN_SHOWS_BEFORE_BREAK } from '../../src/systems/autoAdvance';

describe('AdManager', () => {
  it('does not want a commercial break before any runs complete', () => {
    const ads = new AdManager({ enabled: true });
    expect(ads.shouldShowCommercialBreak()).toBe(false);
  });

  const LONG_AGO = () => MIN_MS_BEFORE_BREAK;
  const finish = (ads: AdManager, runs: number): void => {
    for (let i = 0; i < runs; i++) ads.recordRunCompleted();
  };

  it('offers a break once enough shows are done and the session is old enough (Poki paces the ads itself after that)', () => {
    const ads = new AdManager({ enabled: true, sinceFirstStartMs: LONG_AGO });
    finish(ads, MIN_SHOWS_BEFORE_BREAK);
    expect(ads.shouldShowCommercialBreak()).toBe(true);
  });

  it('holds a new player back: too few shows, or too soon after the first start', () => {
    const few = new AdManager({ enabled: true, sinceFirstStartMs: LONG_AGO });
    finish(few, MIN_SHOWS_BEFORE_BREAK - 1);
    expect(few.shouldShowCommercialBreak()).toBe(false);
    const soon = new AdManager({ enabled: true, sinceFirstStartMs: () => MIN_MS_BEFORE_BREAK - 1 });
    finish(soon, MIN_SHOWS_BEFORE_BREAK);
    expect(soon.shouldShowCommercialBreak()).toBe(false);
  });

  it('is switched on by default: the build that ships must fire the SDK events', () => {
    const ads = new AdManager({ sinceFirstStartMs: LONG_AGO });
    finish(ads, MIN_SHOWS_BEFORE_BREAK);
    expect(ads.shouldShowCommercialBreak()).toBe(true);
  });

  it('playCommercialBreak() resets the run counter', async () => {
    const ads = new AdManager({ enabled: true, sinceFirstStartMs: LONG_AGO });
    finish(ads, MIN_SHOWS_BEFORE_BREAK);
    expect(ads.shouldShowCommercialBreak()).toBe(true);

    await ads.playCommercialBreak();
    expect(ads.shouldShowCommercialBreak()).toBe(false);
  });

  it('playCommercialBreak() calls onAdStart before the break and onAdEnd after', async () => {
    const ads = new AdManager({ enabled: true });
    const calls: string[] = [];
    await ads.playCommercialBreak({
      onAdStart: () => calls.push('start'),
      onAdEnd: () => calls.push('end'),
    });
    expect(calls).toEqual(['start', 'end']);
  });

  it('playCommercialBreak() works with no hooks supplied', async () => {
    const ads = new AdManager({ enabled: true });
    await expect(ads.playCommercialBreak()).resolves.toBeUndefined();
  });

  it('playRewarded() calls hooks around the ad and returns the SDK result', async () => {
    const ads = new AdManager({ enabled: true });
    const calls: string[] = [];
    const result = await ads.playRewarded({
      onAdStart: () => calls.push('start'),
      onAdEnd: () => calls.push('end'),
    });
    // No PokiSDK on window in this test environment — poki.ts's wrapper resolves false, which is exactly the "not watched" contract callers must handle.
    expect(result).toBe(false);
    expect(calls).toEqual(['start', 'end']);
  });
});
