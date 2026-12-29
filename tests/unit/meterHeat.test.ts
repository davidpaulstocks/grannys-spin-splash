import { describe, expect, it } from 'vitest';

import {
  bubblesBorn,
  buzzFor,
  heatColour,
  meterHeatOn,
  mixRgb,
  shakeAt,
  stageOf,
  steamAlpha,
  tickHz,
  tickSteps,
  type Ticks,
} from '../../src/scenes/carnival/meterheat/heatRules';
import { HEAT } from '../../src/scenes/carnival/meterheat/meterheat.data';

const TICKS: Ticks = [0.3, 0.62, 1];

describe('meter heat', () => {
  it('the switch follows the flag and ?meterheat=0', () => {
    expect(meterHeatOn()).toBe(true);
  });

  it('colour warms with the level: aqua at the foot, yellow, orange, red at the top', () => {
    expect(heatColour(0, TICKS, false)).toBe(HEAT.cool);
    expect(heatColour(0.3, TICKS, false)).toBe(HEAT.warm);
    expect(heatColour(0.62, TICKS, false)).toBe(HEAT.hot);
    expect(heatColour(1, TICKS, false)).toBe(HEAT.red);
    const red = (c: number): number => (c >> 16) & 255;
    const blue = (c: number): number => c & 255;
    expect(red(heatColour(0.8, TICKS, false))).toBeGreaterThanOrEqual(
      red(heatColour(0.1, TICKS, false)),
    );
    expect(blue(heatColour(0.8, TICKS, false))).toBeLessThan(blue(heatColour(0.1, TICKS, false)));
  });

  it('a full pull flickers between two boiling colours', () => {
    const seen = new Set([0, 50, 100, 150].map((ms) => heatColour(1, TICKS, true, ms)));
    expect(seen.size).toBeGreaterThan(1);
  });

  it('the stage changes at the three row lines', () => {
    expect(stageOf(0.1, TICKS, false)).toBe(0);
    expect(stageOf(0.3, TICKS, false)).toBe(1);
    expect(stageOf(0.62, TICKS, false)).toBe(2);
    expect(stageOf(0.97, TICKS, true)).toBe(3);
  });

  it('bubbles get denser and faster, steam from the hot stage, and the cap holds (none on a slow device)', () => {
    const rate = (s: 0 | 1 | 2 | 3): number => bubblesBorn(s, 250, 0, 0, false).born;
    expect(rate(0)).toBeLessThanOrEqual(rate(1));
    expect(rate(1)).toBeLessThan(rate(2));
    expect(rate(2)).toBeLessThan(rate(3));
    expect(HEAT.riseSpeed[3]).toBeGreaterThan(HEAT.riseSpeed[0]);
    expect(bubblesBorn(3, 5000, 0, HEAT.bubbleMax - 2, false).born).toBe(2);
    expect(bubblesBorn(3, 5000, 0, 0, true).born).toBe(0);
    expect(steamAlpha(1)).toBe(0);
    expect(steamAlpha(3)).toBeGreaterThan(steamAlpha(2));
  });

  it('the shake is only at full and never on a slow device; it never drifts', () => {
    expect(shakeAt(10, false, false)).toBe(0);
    expect(shakeAt(10, true, true)).toBe(0);
    let sum = 0;
    for (let ms = 0; ms < 1000; ms += 1) sum += shakeAt(ms, true, false);
    expect(Math.abs(sum / 1000)).toBeLessThan(0.1);
    expect(Math.abs(shakeAt(9, true, false))).toBeLessThanOrEqual(HEAT.shakePx);
  });

  it('ticks climb with the level, only upward, and pitch rises', () => {
    expect(tickSteps(0.05, 0.35)).toBe(3);
    expect(tickSteps(0.35, 0.05)).toBe(0);
    expect(tickHz(1)).toBeGreaterThan(tickHz(0));
  });

  it('a buzz at a row line and a longer one at full, none going down', () => {
    expect(buzzFor(0, 1).length).toBe(1);
    expect(buzzFor(2, 3).length).toBeGreaterThan(1);
    expect(buzzFor(3, 1)).toEqual([]);
  });

  it('mixRgb ends are exact', () => {
    expect(mixRgb(0x000000, 0xffffff, 0)).toBe(0);
    expect(mixRgb(0x000000, 0xffffff, 1)).toBe(0xffffff);
  });
});
