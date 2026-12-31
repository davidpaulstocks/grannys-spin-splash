import { describe, expect, it } from 'vitest';

import { featureOn } from '../../src/systems/featureSwitch';
import { GAUGE, GAUGE_PARAM } from '../../src/scenes/carnival/powermeter/gauge.data';
import {
  boltScale,
  boltShake,
  gaugeX,
  gaugeY,
  gradeColour,
  isMax,
  litSegments,
  litShare,
  litWidthPx,
  maxFlashAt,
  segmentColour,
  sparkAt,
} from '../../src/scenes/carnival/powermeter/gaugeRules';

describe('the classic power gauge', () => {
  it('has a kill switch that `?gauge=0` flips in a test build only', () => {
    expect(featureOn(GAUGE_PARAM, true, '', true)).toBe(true);
    expect(featureOn(GAUGE_PARAM, true, '?gauge=0', true)).toBe(false);
    expect(featureOn(GAUGE_PARAM, true, '?gauge=0', false)).toBe(true);
  });

  it('lights whole segments: none when empty, one for any pull, all at full', () => {
    expect(litSegments(0)).toBe(0);
    expect(litSegments(0.01)).toBe(1);
    expect(litSegments(0.5)).toBe(GAUGE.segments / 2);
    expect(litSegments(0.51)).toBe(GAUGE.segments / 2 + 1);
    expect(litSegments(1)).toBe(GAUGE.segments);
    expect(litSegments(3)).toBe(GAUGE.segments);
    expect(litShare(1)).toBe(1);
  });

  it('never lights fewer segments for a deeper pull', () => {
    let last = 0;
    for (let l = 0; l <= 1.0001; l += 0.01) {
      const n = litSegments(l);
      expect(n).toBeGreaterThanOrEqual(last);
      last = n;
    }
  });

  it('grades green to red along the bar, so more fill is hotter', () => {
    expect(gradeColour(0)).toBe(GAUGE.stops[0]);
    expect(gradeColour(1)).toBe(GAUGE.stops[GAUGE.stops.length - 1]);
    const red = (c: number): number => (c >> 16) & 255;
    const green = (c: number): number => (c >> 8) & 255;
    expect(red(segmentColour(GAUGE.segments - 1))).toBeGreaterThan(red(segmentColour(0)));
    expect(green(segmentColour(GAUGE.segments - 1))).toBeLessThan(green(segmentColour(0)));
  });

  it('counts a full pull as MAX by the ready flag or by the level', () => {
    expect(isMax(0.5, false)).toBe(false);
    expect(isMax(0.5, true)).toBe(true);
    expect(isMax(GAUGE.maxAt, false)).toBe(true);
    expect(isMax(GAUGE.maxAt - 0.01, false)).toBe(false);
  });

  it('swells the bolt with the level and shakes it only late, never on a slow device', () => {
    expect(boltScale(0)).toBe(1);
    expect(boltScale(1)).toBeCloseTo(1 + GAUGE.boltSwell, 6);
    expect(boltShake(0.3, 1234, false)).toBe(0);
    expect(boltShake(1, 1234, true)).toBe(0);
    const peak = Math.max(
      ...Array.from({ length: 200 }, (_, i) => Math.abs(boltShake(1, i * 7, false))),
    );
    expect(peak).toBeGreaterThan(GAUGE.shakePx * 0.8);
    expect(peak).toBeLessThanOrEqual(GAUGE.shakePx);
  });

  it('flashes at MAX and fades, and the spark burst flies out and fades', () => {
    expect(maxFlashAt(0)).toBe(1);
    expect(maxFlashAt(GAUGE.flashMs)).toBe(0);
    const early = sparkAt(0, 50);
    const late = sparkAt(0, GAUGE.burstMs - 10);
    expect(Math.hypot(late.dx, late.dy)).toBeGreaterThan(Math.hypot(early.dx, early.dy));
    expect(sparkAt(0, GAUGE.burstMs).alpha).toBe(0);
  });

  it('stands inside the screen margins and crops the fill to the lit segments', () => {
    const half = GAUGE.lengthPx / 2 + GAUGE.boltPx + 12;
    expect(gaugeX(360, 1, 0, 720)).toBeLessThanOrEqual(720 - GAUGE.edgePx - half);
    expect(gaugeX(360, -1, 0, 720)).toBeGreaterThanOrEqual(GAUGE.edgePx + half);
    expect(gaugeX(640, 1, 0, 1280, false)).toBeLessThanOrEqual(1280 - GAUGE.edgePx - half);
    expect(gaugeY(600, true, 900)).toBe(600 - GAUGE.liftPx);
    expect(gaugeY(600, false, 720)).toBe(720 - GAUGE.wideFromBottomPx);
    expect(litWidthPx(0)).toBe(0);
    expect(litWidthPx(2)).toBeGreaterThan(litWidthPx(1));
    expect(litWidthPx(GAUGE.segments)).toBeLessThanOrEqual(GAUGE.lengthPx);
  });
});
