import { describe, expect, it } from 'vitest';

import { STRIP } from '../../src/scenes/carnival/band/bandStrip.data';
import {
  inZone,
  lockedAlpha,
  newlyFreed,
  rattleAt,
  slotAt,
  slotState,
  stripGeom,
  tourAt,
  windowFade,
  windowStart,
} from '../../src/scenes/carnival/band/bandStripRules';

const PORTRAIT = { left: 280, right: 1000, top: -139, bottom: 1419, portrait: true };
const LANDSCAPE = { left: 0, right: 1280, top: 0, bottom: 720, portrait: false };

describe('band strip window', () => {
  it('centres the place being played, clamped at both ends', () => {
    expect(windowStart(25, 0, 7)).toBe(0);
    expect(windowStart(25, 5, 7)).toBe(2);
    expect(windowStart(25, 24, 7)).toBe(18);
  });
  it('names each musician', () => {
    const freed = new Set([0, 1]);
    expect(slotState(1, 2, freed)).toBe('freed');
    expect(slotState(2, 2, freed)).toBe('captive');
    expect(slotState(3, 2, freed)).toBe('locked');
    // A replay of a freed place: no captive.
    expect(slotState(0, 0, freed)).toBe('freed');
  });
  it('fades those further ahead, never below the floor', () => {
    expect(lockedAlpha(1)).toBeGreaterThan(lockedAlpha(4));
    expect(lockedAlpha(30)).toBeGreaterThan(0.3);
  });
  it('fades a slot past the window ends over one slot', () => {
    expect(windowFade(3, 7)).toBe(1);
    expect(windowFade(-1, 7)).toBe(0);
    expect(windowFade(7, 7)).toBe(0);
    expect(windowFade(-0.5, 7)).toBeCloseTo(0.5);
  });
});

describe('band strip geometry', () => {
  it('upright: a column up the right edge, freed at the bottom, clear of the play line', () => {
    const g = stripGeom(PORTRAIT);
    expect(g.step.y).toBeLessThan(0);
    expect(g.pre.y).toBeGreaterThan(g.first.y);
    expect(g.post.y).toBeLessThan(slotAt(g, g.window - 1).y);
    expect(g.first.x + STRIP.portrait.face / 2).toBeLessThanOrEqual(PORTRAIT.right);
    expect(g.zone.y + g.zone.h).toBeLessThanOrEqual(PORTRAIT.bottom);
    expect(g.zone.w).toBeGreaterThanOrEqual(96);
  });
  it('sideways: a row along the bottom right, inside the view, a press zone at least 96 tall', () => {
    const g = stripGeom(LANDSCAPE);
    expect(g.step.x).toBeGreaterThan(0);
    expect(g.post.x + STRIP.landscape.pill / 2).toBeLessThanOrEqual(LANDSCAPE.right);
    expect(g.pre.x).toBeGreaterThan(720);
    expect(g.zone.h).toBeGreaterThanOrEqual(96);
    expect(g.zone.y + g.zone.h).toBeLessThanOrEqual(LANDSCAPE.bottom);
    expect(inZone(g, g.first.x, g.first.y)).toBe(true);
    expect(inZone(g, 640, 360)).toBe(false);
  });
});

describe('band strip moments', () => {
  it('the tour zooms, runs its wave the length of the window, swells the far pill, then ends', () => {
    expect(tourAt(-1, 7)).toBeNull();
    expect(tourAt(99999, 7)).toBeNull();
    const mid = tourAt(600, 7);
    expect(mid?.zoom).toBeGreaterThan(1);
    const late = tourAt(2000, 7);
    expect(late?.wave).toBeCloseTo(7);
  });
  it('sees nobody as new the first time, then the ones freed since', () => {
    expect(newlyFreed(null, new Set([0, 1]))).toEqual([]);
    expect(newlyFreed(new Set([0]), new Set([0, 1, 2]))).toEqual([1, 2]);
  });
  it('rattles only caged faces', () => {
    const base = { ms: 1700, k: 3, caged: true, captive: true, fresh: false, wave: null };
    expect(rattleAt({ ...base, caged: false })).toBe(0);
    expect(rattleAt({ ...base, captive: false })).toBe(0);
    expect(Math.abs(rattleAt({ ...base, ms: 1700 }))).toBeGreaterThan(0);
    expect(Math.abs(rattleAt({ ...base, captive: false, wave: 3, ms: 30 }))).toBeGreaterThan(0);
  });
});
