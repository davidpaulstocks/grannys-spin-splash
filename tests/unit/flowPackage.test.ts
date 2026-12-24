import { describe, expect, it } from 'vitest';

import { CAGE } from '../../src/scenes/carnival/carnival.data';
import { IDLE_RUNG_MS, LURE_COOLDOWN_MS } from '../../src/scenes/carnival/idle/idle.data';
import { flockDue, FLOCK_AFTER_MS } from '../../src/scenes/carnival/waves/fillFlock';
import { resetWallClock, wallStep } from '../../src/scenes/carnival/waves/wallClock';
import { nearestCoin } from '../../src/scenes/carnival/win/rainRules';

const base = { directorPhase: 'waves', approaching: false, flowPhase: 'clear', phaseMs: 800 };

describe('P5 flow numbers', () => {
  it('idle ladder is early and the lure is cheap to repeat', () => {
    expect(IDLE_RUNG_MS.tiptoe).toBe(2000);
    expect(IDLE_RUNG_MS.fire).toBe(4000);
    expect(LURE_COOLDOWN_MS).toBe(12000);
  });
  it('the cage frees itself after 2.5 s', () => {
    expect(CAGE.finalAutoMs).toBe(2500);
  });
});

describe('fill flock', () => {
  it('is sent in a clear that is not the last, after the wash', () => {
    expect(flockDue(base, 0)).toBe(true);
    expect(flockDue({ ...base, phaseMs: FLOCK_AFTER_MS - 1 }, 0)).toBe(false);
    expect(flockDue({ ...base, flowPhase: 'breather', phaseMs: 0 }, 0)).toBe(true);
  });
  it('is not sent before a boss, in a run, or onto a busy wall', () => {
    expect(flockDue({ ...base, approaching: true }, 0)).toBe(false);
    expect(flockDue({ ...base, flowPhase: 'run' }, 0)).toBe(false);
    expect(flockDue({ ...base, directorPhase: 'boss' }, 0)).toBe(false);
    expect(flockDue(base, 5)).toBe(false);
  });
});

describe('wall clock', () => {
  it('leaves normal frames alone and makes up a capped slow frame', () => {
    resetWallClock();
    expect(wallStep(16, 1000)).toBe(16);
    expect(wallStep(16, 1016)).toBe(16);
    expect(wallStep(50, 1182)).toBe(166);
    expect(wallStep(50, 5000)).toBe(250);
  });
});

describe('win rain', () => {
  const coins = [
    { x: 100, y: 100, live: true },
    { x: 400, y: 400, live: true },
    { x: 410, y: 405, live: false },
  ];
  it('pops the nearest live coin within reach, else nothing', () => {
    expect(nearestCoin(coins, 410, 405)).toBe(1);
    expect(nearestCoin(coins, 250, 250)).toBe(-1);
  });
});
