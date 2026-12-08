import { describe, expect, it } from 'vitest';

import { SIR_BLOWDRY, SMALL_DRYLING, SMALL_KINDS } from '../../src/entities/dryling/dryling.data';
import {
  blowdryHealthSeconds,
  bossArrives,
  bossComesTo,
  bossDue,
  capProgress,
  drylingPay,
  fastestIndex,
  placeIndexOf,
  settleSide,
  smallArrives,
  smallComesTo,
  smallDue,
  smallDrylingFor,
  soakAfter,
  spinnerSpacing,
  windScaleAt,
} from '../../src/entities/dryling/drylingRules';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';

const FIRST = MAP_PLACES[0]?.id ?? '';
const LAST = MAP_PLACES[MAP_PLACES.length - 1]?.id ?? '';

describe('which Dry-ling a place gets', () => {
  it('is fixed by its place on the journey and cycles the four kinds', () => {
    MAP_PLACES.forEach((p, i) => {
      expect(smallDrylingFor(p.id)).toBe(SMALL_KINDS[i % 4]);
    });
    expect(smallDrylingFor(FIRST)).toBe(smallDrylingFor(FIRST));
  });
  it('treats an unknown place as the first', () => {
    expect(placeIndexOf('nowhere')).toBe(0);
    expect(smallDrylingFor('nowhere')).toBe(SMALL_KINDS[0]);
  });
});

describe("Sir Blowdry's health", () => {
  it('runs from 2.5 s at the first place to 6 s at the last, linearly', () => {
    expect(blowdryHealthSeconds(FIRST, false)).toBeCloseTo(2.5);
    expect(blowdryHealthSeconds(LAST, false)).toBeCloseTo(6);
    const mid = MAP_PLACES[12]?.id ?? '';
    expect(blowdryHealthSeconds(mid, false)).toBeCloseTo(2.5 + (3.5 * 12) / 24);
  });
  it('is halved in a first-ever show', () => {
    expect(blowdryHealthSeconds(LAST, true)).toBeCloseTo(3);
  });
  it('never falls as the journey goes on', () => {
    let before = 0;
    for (const p of MAP_PLACES) {
      const h = blowdryHealthSeconds(p.id, false);
      expect(h).toBeGreaterThanOrEqual(before);
      before = h;
    }
  });
});

describe('when they arrive', () => {
  it('the small one comes in act two, 8 s in, once', () => {
    expect(smallArrives(1, SMALL_DRYLING.arriveActMs - 1, false)).toBe(false);
    expect(smallArrives(1, SMALL_DRYLING.arriveActMs, false)).toBe(true);
    expect(smallArrives(1, 9000, true)).toBe(false);
    expect(smallArrives(0, 9000, false)).toBe(false);
    expect(smallArrives(2, 9000, false)).toBe(false);
  });
  it('Sir Blowdry comes in act three at 16 s, or sooner at 90% fill, once', () => {
    expect(bossArrives(2, 15999, 0.3, false)).toBe(false);
    expect(bossArrives(2, 16000, 0.3, false)).toBe(true);
    expect(bossArrives(2, 4000, 0.9, false)).toBe(true);
    expect(bossArrives(2, 20000, 1, true)).toBe(false);
    expect(bossArrives(1, 20000, 1, false)).toBe(false);
  });
});

describe('which shows they come to', () => {
  it('leaves the first two shows clear of the small one and the first show clear of Sir Blowdry', () => {
    const second = MAP_PLACES[1]?.id ?? '';
    const third = MAP_PLACES[2]?.id ?? '';
    expect(smallComesTo(FIRST)).toBe(false);
    expect(smallComesTo(second)).toBe(false);
    expect(smallComesTo(third)).toBe(true);
    expect(bossComesTo(FIRST)).toBe(false);
    expect(bossComesTo(second)).toBe(true);
    expect(smallDue(FIRST, 1, SMALL_DRYLING.arriveActMs, false)).toBe(false);
    expect(smallDue(third, 1, SMALL_DRYLING.arriveActMs, false)).toBe(true);
    expect(bossDue(FIRST, 2, SIR_BLOWDRY.arriveActMs, 0.3, false)).toBe(false);
    expect(bossDue(LAST, 2, SIR_BLOWDRY.arriveActMs, 0.3, false)).toBe(true);
  });
});

describe('the star held back', () => {
  it('caps the fill at 90% while he is out and not otherwise', () => {
    expect(capProgress(1, true)).toBe(SIR_BLOWDRY.fillCap);
    expect(capProgress(0.5, true)).toBe(0.5);
    expect(capProgress(1, false)).toBe(1);
  });
});

describe('who the warm air dries', () => {
  const grid = [
    { x: 0, y: 0 },
    { x: 200, y: 0 },
    { x: 400, y: 0 },
    { x: 0, y: 200 },
    { x: 200, y: 200 },
    { x: 400, y: 200 },
  ];
  it('finds the spacing of a grid', () => {
    expect(spinnerSpacing(grid)).toBeCloseTo(200);
    expect(spinnerSpacing([{ x: 1, y: 1 }])).toBe(0);
  });
  it('winds down 2.5 times as fast within 1.6 spacings and normally beyond', () => {
    const boss = { x: 200, y: 100 };
    expect(windScaleAt({ x: 200, y: 200 }, boss, 200)).toBe(SIR_BLOWDRY.windDecayScale);
    expect(windScaleAt({ x: 200 + 1.6 * 200, y: 100 }, boss, 200)).toBe(SIR_BLOWDRY.windDecayScale);
    expect(windScaleAt({ x: 200 + 1.7 * 200, y: 100 }, boss, 200)).toBe(1);
  });
  it('picks the fastest instrument, the lowest seat on a tie', () => {
    expect(fastestIndex([10, 80, 80, 5])).toBe(1);
    expect(fastestIndex([])).toBe(-1);
  });
});

describe('soaking', () => {
  it('takes a second off for a second of water, and taps count in seconds too', () => {
    expect(soakAfter(1.5, 0.5, true, 0)).toBeCloseTo(1);
    expect(soakAfter(1.5, 0.5, false, 0)).toBeCloseTo(1.5);
    expect(soakAfter(1.5, 0.016, false, 0.5)).toBeCloseTo(1);
    expect(soakAfter(0.2, 1, true, 0)).toBe(0);
  });
  it('pays a share of the yardstick with a floor', () => {
    expect(drylingPay(1000, 0.12)).toBe(120);
    expect(drylingPay(1, 0.12)).toBe(2);
  });
  it('settles toward the middle of the stage', () => {
    expect(settleSide(100, 640)).toBe(1);
    expect(settleSide(900, 640)).toBe(-1);
  });
});
