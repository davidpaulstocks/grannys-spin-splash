import { describe, expect, it } from 'vitest';

import {
  CalmBudget,
  SparkleLimiter,
  capFlash,
  capHitStop,
  capShake,
  onBeat,
  onBeatScale,
} from '../../src/scenes/restore/calm/calmBudget';
import {
  FLASH_MAX_ALPHA,
  HIT_STOP_MAX_MS,
  MAX_ATTENTION_FX,
  ON_BEAT_SCALE,
  SHAKE_MAX_PX,
} from '../../src/scenes/restore/restore.data';

describe('CalmBudget', () => {
  it('grants no more than MAX_ATTENTION_FX slots', () => {
    const budget = new CalmBudget();
    for (let i = 0; i < MAX_ATTENTION_FX; i++) expect(budget.request('glow')).toBe(true);
    expect(budget.request('hand')).toBe(false);
    expect(budget.count).toBe(MAX_ATTENTION_FX);
  });

  it('frees a slot on release and ignores a release it does not hold', () => {
    const budget = new CalmBudget();
    budget.request('glow');
    budget.release('hand');
    expect(budget.count).toBe(1);
    budget.release('glow');
    expect(budget.count).toBe(0);
    expect(budget.request('pop')).toBe(true);
  });

  it('never counts above the cap however it is hammered', () => {
    const budget = new CalmBudget();
    for (let i = 0; i < 50; i++) budget.request('spark');
    expect(budget.count).toBe(MAX_ATTENTION_FX);
    budget.clear();
    expect(budget.count).toBe(0);
  });
});

describe('caps', () => {
  it('caps shake, flash and hit-stop and never goes negative', () => {
    expect(capShake(100)).toBe(SHAKE_MAX_PX);
    expect(capShake(-3)).toBe(0);
    expect(capFlash(1)).toBe(FLASH_MAX_ALPHA);
    expect(capFlash(0.1)).toBe(0.1);
    expect(capHitStop(900)).toBe(HIT_STOP_MAX_MS);
    expect(capHitStop(-1)).toBe(0);
  });
});

describe('SparkleLimiter', () => {
  it('allows three a second and lets more through as the window moves on', () => {
    const limiter = new SparkleLimiter();
    const allowed = [0, 10, 20, 30, 400, 999].filter((t) => limiter.allow(t));
    expect(allowed).toEqual([0, 10, 20]);
    expect(limiter.allow(1005)).toBe(true);
  });
});

describe('on the beat', () => {
  it('widens only within the window of a beat, either side', () => {
    expect(onBeat(0.02, 500)).toBe(true);
    expect(onBeat(0.98, 500)).toBe(true);
    expect(onBeat(0.5, 500)).toBe(false);
    expect(onBeatScale(0.01, 500)).toBe(ON_BEAT_SCALE);
    expect(onBeatScale(0.4, 500)).toBe(1);
  });
});
