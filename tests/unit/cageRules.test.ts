import { describe, expect, it } from 'vitest';

import {
  autoBreakShare,
  cageAssist,
  cageHandWanted,
  cageMoment,
  climaxShake,
  crackStage,
  decayFill,
  heartbeatGap,
  hitFill,
  litLock,
} from '../../src/scenes/carnival/cageRules';
import { CAGE } from '../../src/scenes/carnival/carnival.data';

describe('which padlock is lit', () => {
  it('lights locks 0 and 1 at their milestones, in order, and never lock 2', () => {
    expect(litLock(0, 0, 0)).toBe(-1);
    expect(litLock(12, 0, 0)).toBe(0);
    expect(litLock(40, 0, 0)).toBe(0);
    expect(litLock(20, 0, 1)).toBe(-1);
    expect(litLock(30, 0, 1)).toBe(1);
    expect(litLock(500, 0, 2)).toBe(-1);
  });
  it('asks for more progress in later rounds', () => {
    expect(litLock(12, 3, 0)).toBe(-1);
    expect(litLock(12 * 1.9, 3, 0)).toBe(0);
  });
});

describe('an earned padlock pops by itself', () => {
  it('breaks a moment after its wave is cleared, with no shot at the corner cage', () => {
    expect(autoBreakShare(0)).toBe(0);
    expect(autoBreakShare(CAGE.autoBreakMs / 2)).toBeCloseTo(0.5);
    expect(autoBreakShare(CAGE.autoBreakMs)).toBe(1);
    expect(autoBreakShare(CAGE.autoBreakMs * 5)).toBe(1);
    // Just after the wave's wash (500 ms), well under a second: cause and effect.
    expect(CAGE.autoBreakMs).toBeGreaterThan(500);
    expect(CAGE.autoBreakMs).toBeLessThanOrEqual(1000);
  });
});

describe('filling the final lock', () => {
  it('one hit frees the final lock', () => {
    expect(hitFill(false)).toBe(1);
    expect(hitFill(true)).toBe(1);
  });
  it('holds a moment after the last hit, then leaks, never below zero', () => {
    expect(decayFill(0.5, 100, 1)).toBe(0.5);
    expect(decayFill(0.5, CAGE.finalIdleMs + 1, 1)).toBeCloseTo(0.5 - CAGE.finalDecayPerS);
    expect(decayFill(0.01, 9999, 5)).toBe(0);
  });
});

describe('the final cage', () => {
  it('cracks by stages as it fills', () => {
    expect(crackStage(0)).toBe(0);
    expect(crackStage(0.5)).toBe(CAGE.crackStages / 2);
    expect(crackStage(1)).toBe(CAGE.crackStages);
    expect(crackStage(7)).toBe(CAGE.crackStages);
  });
  it('the heartbeat races and the shake builds as it fills', () => {
    expect(heartbeatGap(0)).toBe(CAGE.heartSlowMs);
    expect(heartbeatGap(1)).toBe(CAGE.heartFastMs);
    expect(climaxShake(0.1)).toBe(0);
    expect(climaxShake(1)).toBe(1);
    expect(climaxShake(0.6)).toBeGreaterThan(climaxShake(0.4));
  });
});

describe('aim assist', () => {
  const lock = { x: 100, y: 100, r: 50 };
  it('pulls onto the target from well outside its edge', () => {
    expect(cageAssist({ x: 100 + 50 + 150, y: 100 }, lock, 180)).toEqual({ x: 100, y: 100 });
  });
  it('leaves a far aim alone', () => {
    expect(cageAssist({ x: 900, y: 100 }, lock, 180)).toEqual({ x: 900, y: 100 });
  });
});

describe('the pointing hand', () => {
  it('reads the moment from the lit lock and the finale', () => {
    expect(cageMoment(-1, false, false)).toBe('idle');
    expect(cageMoment(0, false, false)).toBe('lit');
    expect(cageMoment(-1, true, true)).toBe('final');
    expect(cageMoment(-1, true, false)).toBe('climax');
    expect(cageMoment(1, true, false)).toBe('climax');
  });
  it('shows only while the final cage waits for its hit, never at a padlock that pops by itself', () => {
    expect(cageHandWanted('final', false)).toBe(true);
    expect(cageHandWanted('final', true)).toBe(false);
    expect(cageHandWanted('lit', false)).toBe(false);
    expect(cageHandWanted('idle', false)).toBe(false);
  });
  it('is gone once the last lock has burst, so it never stands over the win card', () => {
    expect(cageHandWanted('climax', false)).toBe(false);
    expect(cageHandWanted(cageMoment(-1, true, false), false)).toBe(false);
  });
});
