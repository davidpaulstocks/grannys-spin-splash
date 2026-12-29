import { describe, expect, it } from 'vitest';

import { METER } from '../../src/scenes/carnival/powermeter/powermeter.data';
import {
  barX,
  fillShare,
  flashAt,
  levelStep,
  meterFade,
  powerMeterOn,
  rowTicks,
  sideAway,
  sweetSpot,
} from '../../src/scenes/carnival/powermeter/meterRules';
import { depthFor } from '../../src/scenes/carnival/depthfire/depthFireRules';

describe('the power meter', () => {
  it('is on, and `?powermeter=0` turns it off in a test build only', () => {
    expect(powerMeterOn('', true, true)).toBe(true);
    expect(powerMeterOn('?powermeter=0', true, true)).toBe(false);
    expect(powerMeterOn('?powermeter=0', false, true)).toBe(true);
    expect(powerMeterOn('', true, false)).toBe(false);
  });

  it('fills with the same depth the landing mark uses, from empty to full', () => {
    expect(fillShare(depthFor(0))).toBe(0);
    expect(fillShare(depthFor(1))).toBe(1);
    expect(fillShare(depthFor(0.5))).toBeCloseTo(Math.pow(0.5, 0.8), 6);
    expect(fillShare(-0.3)).toBe(0);
    expect(fillShare(1.7)).toBe(1);
  });

  it('places three row ticks, ordered, apart, the last at the back', () => {
    const depthOf = (y: number): number => Math.max(0, Math.min(1, (700 - y) / 400));
    const t = rowTicks(300, 600, depthOf);
    expect(t[2]).toBe(1);
    expect(t[1] - t[0]).toBeGreaterThanOrEqual(METER.minGap - 1e-9);
    expect(1 - t[1]).toBeGreaterThanOrEqual(METER.minGap - 1e-9);
    expect(t[0]).toBeGreaterThan(0);
    // Lanes far from the span still give three usable ticks.
    const flat = rowTicks(0, 30, () => 0);
    expect(flat[0]).toBeGreaterThanOrEqual(METER.minGap);
    expect(flat[1]).toBeGreaterThan(flat[0]);
    const deep = rowTicks(0, 30, () => 1);
    expect(deep[1]).toBeLessThan(1);
    expect(deep[0]).toBeLessThan(deep[1]);
  });

  it('finds the sweet spot at the nearest creature and lights it when the level is within reach', () => {
    expect(sweetSpot([], 0.5)).toBeNull();
    expect(sweetSpot([0.2, 0.7], 0.6)).toEqual({ u: 0.7, lit: false });
    const near = sweetSpot([0.2, 0.7], 0.7 - METER.sweetHalf + 0.001);
    expect(near?.u).toBe(0.7);
    expect(near?.lit).toBe(true);
    expect(sweetSpot([1.4], 1)).toEqual({ u: 1, lit: true });
  });

  it('follows a rising pull exactly and snaps down fast on a release', () => {
    expect(levelStep(0.2, 0.9, 16)).toBe(0.9);
    expect(levelStep(1, 0, METER.snapMs / 2)).toBeCloseTo(0.5, 6);
    expect(levelStep(1, 0, METER.snapMs * 2)).toBe(0);
    expect(levelStep(0.3, 0.3, 16)).toBe(0.3);
  });

  it('fades in while pulling and out after', () => {
    expect(meterFade(0, true, METER.fadeInMs)).toBe(1);
    expect(meterFade(1, false, METER.fadeOutMs)).toBe(0);
    expect(meterFade(0.5, true, 0)).toBe(0.5);
  });

  it('stands on the right unless the press began well right of the middle, inside the margins', () => {
    expect(sideAway(640, 640)).toBe(1);
    expect(sideAway(640 + METER.sideDeadPx - 1, 640)).toBe(1);
    expect(sideAway(640 + METER.sideDeadPx + 1, 640)).toBe(-1);
    expect(sideAway(100, 640)).toBe(1);
    expect(barX(640, 1, 280, 1000)).toBe(640 + METER.beside);
    expect(barX(640, 1, 280, 700)).toBe(700 - METER.edgePx - METER.widthPx / 2);
    expect(barX(640, -1, 600, 1000)).toBe(600 + METER.edgePx + METER.widthPx / 2);
  });

  it('flashes at the moment it fills and is gone after', () => {
    expect(flashAt(0)).toBe(1);
    expect(flashAt(METER.flashMs)).toBe(0);
  });
});
