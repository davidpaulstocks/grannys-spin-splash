import { describe, expect, it } from 'vitest';

import { ArrivalTracker } from '../../src/scenes/show/ArrivalTracker';
import { ARRIVE_COOLDOWN_MS, TAP_IDLE_MS, TAUGHT_TAPS } from '../../src/scenes/show/gestures';
import { burstReach } from '../../src/scenes/show/fxRules';
import { MARK_FLASH_SPAN, markFlash } from '../../src/scenes/show/ringShape';
import { TapTeaching } from '../../src/scenes/show/tapTeaching';
import { TAP_MAX_MS, TAP_MAX_PX, isTapPress } from '../../src/utils/tapPress';

const drum = { id: 1, x: 100, y: 100, r: 40 };
const other = { id: 2, x: 300, y: 100, r: 40 };

describe('arrivals', () => {
  it('strikes once when the aim enters a disc from outside', () => {
    const t = new ArrivalTracker();
    expect(t.update({ x: 0, y: 100 }, [drum], 0)).toEqual([]);
    expect(t.update({ x: 80, y: 100 }, [drum], 16)).toEqual([1]);
    expect(t.update({ x: 100, y: 100 }, [drum], 32)).toEqual([]);
    expect(t.update({ x: 110, y: 100 }, [drum], 48)).toEqual([]);
  });
  it('does not strike an aim that starts inside, or one that is resting', () => {
    const t = new ArrivalTracker();
    expect(t.update({ x: 100, y: 100 }, [drum], 0)).toEqual([]);
    expect(t.update({ x: 100, y: 100 }, [drum], 16)).toEqual([]);
  });
  it('strikes a disc passed straight through in one frame, and each drum of a run', () => {
    const t = new ArrivalTracker();
    t.update({ x: 0, y: 100 }, [drum, other], 0);
    expect(t.update({ x: 400, y: 100 }, [drum, other], 16)).toEqual([1, 2]);
  });
  it('waits the cooldown before an instrument can be struck again', () => {
    const t = new ArrivalTracker();
    t.update({ x: 0, y: 100 }, [drum], 0);
    expect(t.update({ x: 80, y: 100 }, [drum], 10)).toEqual([1]);
    t.update({ x: 0, y: 100 }, [drum], 20);
    expect(t.update({ x: 80, y: 100 }, [drum], 30)).toEqual([]);
    t.update({ x: 0, y: 100 }, [drum], 40);
    expect(t.update({ x: 80, y: 100 }, [drum], 10 + ARRIVE_COOLDOWN_MS + 1)).toEqual([1]);
  });
  it('forgets the path on reset: a new touch is not an arrival', () => {
    const t = new ArrivalTracker();
    t.update({ x: 0, y: 100 }, [drum], 0);
    t.reset();
    expect(t.update({ x: 80, y: 100 }, [drum], 500)).toEqual([]);
  });
});

describe('what a tap is', () => {
  it('is quick and stays put', () => {
    expect(isTapPress(TAP_MAX_MS, TAP_MAX_PX)).toBe(true);
    expect(isTapPress(TAP_MAX_MS + 1, 0)).toBe(false);
    expect(isTapPress(50, TAP_MAX_PX + 1)).toBe(false);
  });
});

describe('the tap teaching', () => {
  it('is due after the aim has rested near a struck instrument long enough, until a tap', () => {
    const t = new TapTeaching(0);
    t.watch(true, TAP_IDLE_MS - 1);
    expect(t.due()).toBe(false);
    t.watch(false, 5000);
    expect(t.due()).toBe(false);
    t.watch(true, 1);
    expect(t.due()).toBe(true);
    t.tap();
    expect(t.due()).toBe(false);
  });
  it('stops teaching after the taught count, and comes back only after an act with no tap', () => {
    const t = new TapTeaching(TAUGHT_TAPS - 1);
    expect(t.active).toBe(true);
    t.tap();
    expect(t.active).toBe(false);
    t.watch(true, TAP_IDLE_MS * 2);
    expect(t.due()).toBe(false);
    t.actChanged();
    expect(t.active).toBe(false);
    t.actChanged();
    expect(t.active).toBe(true);
    t.watch(true, TAP_IDLE_MS);
    expect(t.due()).toBe(true);
    t.tap();
    expect(t.active).toBe(false);
  });
});

describe('quieter rings', () => {
  it('flashes the tap mark on the beat only', () => {
    expect(markFlash(0)).toBe(1);
    expect(markFlash(0.999)).toBeCloseTo(0.995, 2);
    expect(markFlash(MARK_FLASH_SPAN)).toBe(0);
    expect(markFlash(0.5)).toBe(0);
  });
  it('caps a burst at 1.8 radii and at half the gap to a neighbour', () => {
    expect(burstReach(40, [])).toBeCloseTo(72);
    // A neighbour 120 away, radius 40: the gap is 40, so the ring ends 20 past the disc.
    expect(burstReach(40, [{ dx: 120, dy: 0, r: 40 }])).toBeCloseTo(60);
    // A neighbour touching: still seen a little beyond the disc.
    expect(burstReach(40, [{ dx: 80, dy: 0, r: 40 }])).toBeCloseTo(46);
  });
});
