import { describe, expect, it, vi } from 'vitest';

import { RestoreBus } from '../../src/scenes/restore/restoreBus';
import {
  FRAME_ORDER,
  START_ORDER,
  WATER_ORDER,
  landingRadius,
  routeWater,
} from '../../src/scenes/restore/restoreFrame';
import {
  maxFadedVisible,
  placeSoakScale,
  soakSecondsFor,
  stageMarks,
} from '../../src/scenes/restore/restoreRules';
import { SOAK_PLACE_CAP, SPLASH_SCALE } from '../../src/scenes/restore/restore.data';
import type { Landing, RestorePorts, RestoreRun } from '../../src/scenes/restore/restore.types';

const PORTS: (keyof RestorePorts)[] = [
  'calm',
  'wash',
  'cast',
  'leader',
  'gifts',
  'travel',
  'twists',
  'script',
  'hose',
  'guide',
  'sound',
  'opening',
  'row',
];

describe('the event bus', () => {
  it('delivers typed payloads in order, once, and forgets', () => {
    const bus = new RestoreBus();
    const heard: string[] = [];
    bus.on('padlock', ({ index }) => heard.push(`a${index}`));
    bus.once('padlock', ({ index }) => heard.push(`b${index}`));
    bus.on('cageOpen', () => heard.push('open'));
    bus.emit('padlock', { index: 0 });
    bus.emit('padlock', { index: 1 });
    bus.emit('cageOpen');
    expect(heard).toEqual(['a0', 'b0', 'a1', 'open']);
    expect(bus.count('padlock')).toBe(1);
    bus.clear();
    bus.emit('padlock', { index: 2 });
    expect(heard).toHaveLength(4);
  });

  it('lets a listener take itself off while being told', () => {
    const bus = new RestoreBus();
    const calls: number[] = [];
    const first = (): void => {
      calls.push(1);
      bus.off('leaderBack', first);
    };
    bus.on('leaderBack', first).on('leaderBack', () => calls.push(2));
    bus.emit('leaderBack');
    bus.emit('leaderBack');
    expect(calls).toEqual([1, 2, 2]);
  });
});

describe('the frame', () => {
  it('starts, steps and routes every module exactly once', () => {
    for (const order of [START_ORDER, FRAME_ORDER]) {
      expect([...order].sort()).toEqual([...PORTS].sort());
    }
    expect(new Set(WATER_ORDER).size).toBe(WATER_ORDER.length);
    expect(WATER_ORDER[WATER_ORDER.length - 1]).toBe('cast');
    expect(START_ORDER[0]).toBe('calm');
  });

  it('stamps every landing and stops the water at the first taker', () => {
    const taken: string[] = [];
    const taker = (name: string, takes: boolean) => ({
      takeWater: vi.fn((_l: Landing, s: number) => {
        taken.push(`${name}:${s}`);
        return takes;
      }),
    });
    const stamp = vi.fn();
    const ports = {
      wash: { stamp },
      gifts: { ...taker('gifts', false), brushRadius: () => 40, soakPower: () => 2 },
      twists: taker('twists', false),
      travel: taker('travel', false),
      leader: taker('leader', true),
      cast: taker('cast', true),
    } as unknown as RestorePorts;
    const run = { leaving: false } as RestoreRun;
    routeWater(ports, run, { x: 1, y: 2, seconds: 0.5, splash: true });
    expect(stamp).toHaveBeenCalledWith(1, 2, 40 * SPLASH_SCALE);
    expect(taken).toEqual(['twists:1', 'gifts:1', 'travel:1', 'leader:1']);
    run.leaving = true;
    routeWater(ports, run, { x: 1, y: 2, seconds: 0.5, splash: false });
    expect(stamp).toHaveBeenCalledTimes(1);
    expect(landingRadius(10, false)).toBe(10);
  });
});

describe('the contract rules', () => {
  it('marks 3, 5, 8 in the Garden and shares elsewhere, never decreasing', () => {
    expect(stageMarks(0, 8)).toEqual([3, 5, 8]);
    expect(stageMarks(1, 10)).toEqual([4, 7, 10]);
    for (let place = 0; place < 25; place++) {
      for (let n = 1; n <= 20; n++) {
        const [a, b, c] = stageMarks(place, n);
        expect(a).toBeGreaterThanOrEqual(1);
        expect(b).toBeGreaterThanOrEqual(a);
        expect(c).toBe(n);
        expect(b).toBeLessThanOrEqual(c);
      }
    }
  });

  it('shows one faded musician before the first return, then two in the Garden and three after', () => {
    expect(maxFadedVisible(0, 0)).toBe(1);
    expect(maxFadedVisible(0, 1)).toBe(2);
    expect(maxFadedVisible(3, 1)).toBe(3);
  });

  it('asks 8% more water a place, capped', () => {
    expect(placeSoakScale(0)).toBe(1);
    expect(placeSoakScale(1)).toBeCloseTo(1.08);
    expect(placeSoakScale(100)).toBe(SOAK_PLACE_CAP);
    expect(soakSecondsFor('medium', 0)).toBe(7.5);
    expect(soakSecondsFor('large', 0)).toBeGreaterThan(soakSecondsFor('small', 0));
  });
});
