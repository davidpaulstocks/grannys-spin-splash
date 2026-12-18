import { describe, expect, it } from 'vitest';

import { SessionClock, firstCoinBucket, firstPressBucket } from '../../src/systems/sessionClock';

describe('the first-minute buckets', () => {
  it('names the first press', () => {
    expect([0.5, 2, 4.9, 5, 9.9, 10, 40].map(firstPressBucket)).toEqual([
      'lt2',
      'lt5',
      'lt5',
      'lt10',
      'lt10',
      'gt10',
      'gt10',
    ]);
  });

  it('names the first coin', () => {
    expect([1, 3, 5.9, 6, 9.9, 10].map(firstCoinBucket)).toEqual([
      'lt3',
      'lt6',
      'lt6',
      'lt10',
      'lt10',
      'gt10',
    ]);
  });
});

describe('the session clock', () => {
  it('reports each minute mark once, at live play time', () => {
    const clock = new SessionClock();
    expect(clock.advance(59_000, true)).toEqual([]);
    expect(clock.advance(1_000, true)).toEqual([1]);
    expect(clock.advance(1_000, true)).toEqual([]);
    expect(clock.advance(60_000, true)).toEqual([2]);
  });

  it('stops counting when play is not live (the map, a pause)', () => {
    const clock = new SessionClock();
    clock.advance(30_000, true);
    clock.advance(600_000, false);
    expect(clock.liveMs).toBe(30_000);
    expect(clock.advance(30_000, true)).toEqual([1]);
  });

  it('can cross several marks in one long frame, in order', () => {
    expect(new SessionClock().advance(11 * 60_000, true)).toEqual([1, 2, 3, 5, 10]);
  });

  it('reports the first press and the first coin once a session', () => {
    const clock = new SessionClock();
    expect(clock.press(1)).toBe('lt2');
    expect(clock.press(1)).toBeNull();
    expect(clock.coin(2)).toBe('lt3');
    expect(clock.coin(2)).toBeNull();
  });
});
