import { describe, expect, it } from 'vitest';

import {
  chainTier,
  edgeGap,
  hexToInt,
  holdPresses,
  isBullseye,
  isMoving,
  isNearMiss,
  jetWidth,
  onBeat,
} from '../../src/scenes/concert/verb/verbRules';

describe('verb rules', () => {
  it('finds the beat window on both sides of a beat', () => {
    expect(onBeat(0.02, 500)).toBe(true);
    expect(onBeat(0.98, 500)).toBe(true);
    expect(onBeat(0.5, 500)).toBe(false);
    expect(onBeat(0.0, 0)).toBe(false);
  });
  it('reads a bullseye by the instrument radius', () => {
    expect(isBullseye(3, 4, 30)).toBe(true);
    expect(isBullseye(20, 0, 30)).toBe(false);
  });
  it('tells a moving target by speed', () => {
    expect(isMoving(10, 0, 100)).toBe(true);
    expect(isMoving(1, 0, 100)).toBe(false);
  });
  it('maps chain lengths to tiers', () => {
    expect([2, 3, 5, 8, 12, 20].map(chainTier)).toEqual([0, 1, 2, 3, 4, 4]);
  });
  it('turns a held trigger into presses', () => {
    expect(holdPresses(0, 0)).toBe(0);
    expect(holdPresses(1000, 0)).toBeGreaterThan(3);
    expect(holdPresses(1000, 99)).toBe(0);
  });
  it('never makes the idle jet weaker', () => {
    expect(jetWidth(0, false)).toBe(1);
    expect(jetWidth(1, false)).toBeGreaterThan(jetWidth(0.5, false));
    expect(jetWidth(1, true)).toBeGreaterThan(jetWidth(1, false));
  });
  it('flags near misses just outside an edge', () => {
    expect(isNearMiss(edgeGap(60, 0, 0, 0, 40))).toBe(true);
    expect(isNearMiss(edgeGap(20, 0, 0, 0, 40))).toBe(false);
    expect(isNearMiss(edgeGap(200, 0, 0, 0, 40))).toBe(false);
  });
  it('parses a hex colour', () => {
    expect(hexToInt('#ff8800')).toBe(0xff8800);
    expect(hexToInt('nope')).toBe(0xffffff);
  });
});
