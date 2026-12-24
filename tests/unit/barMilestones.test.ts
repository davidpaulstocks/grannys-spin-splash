import { describe, expect, it } from 'vitest';

import { BarMilestones } from '../../src/scenes/carnival/shop/BarMilestones';
import {
  colourShare,
  glowStep,
  notchDue,
  notchSwell,
  passedAt,
} from '../../src/scenes/carnival/shop/milestoneRules';
import { MILESTONE } from '../../src/scenes/carnival/shop/shop.data';

/** Steps `m` every 16 ms for `ms`, collecting the notches that pulse. */
function run(
  m: BarMilestones,
  id: string,
  share: number,
  ms: number,
  blocked = false,
  shown = share,
): number[] {
  const out: number[] = [];
  for (let t = 0; t < ms; t += 16) {
    const n = m.step(id, share, shown, 16, blocked);
    if (n !== null) out.push(n);
  }
  return out;
}

describe('saving up you can see: the rules', () => {
  it('marks a quarter, a half and three quarters on the bar, and pulses at 90% as well', () => {
    expect(MILESTONE.marks).toEqual([25, 50, 75]);
    expect(MILESTONE.steps).toEqual([25, 50, 75, 90]);
  });

  it('colours the picture to the bar share, never past it', () => {
    expect(colourShare(0.37)).toBeCloseTo(0.37);
    expect(colourShare(2)).toBe(1);
  });

  it('knows which notches a share is past', () => {
    expect(passedAt(0)).toEqual([false, false, false, false]);
    expect(passedAt(0.5)).toEqual([true, true, false, false]);
    expect(passedAt(0.95)).toEqual([true, true, true, true]);
  });

  it('pulses the lowest notch passed and not yet pulsed', () => {
    expect(notchDue(0.2, [false, false, false, false])).toBe(-1);
    expect(notchDue(0.6, [false, false, false, false])).toBe(0);
    expect(notchDue(0.6, [true, false, false, false])).toBe(1);
    expect(notchDue(0.6, [true, true, false, false])).toBe(-1);
    expect(notchDue(1, [true, true, true, false])).toBe(3);
  });

  it('steps the ring glow up with each notch: 0.12, 0.20, 0.30, 0.42, 0.55', () => {
    expect(glowStep([false, false, false, false])).toBe(0.12);
    expect(glowStep([true, false, false, false])).toBe(0.2);
    expect(glowStep([true, true, false, false])).toBe(0.3);
    expect(glowStep([true, true, true, false])).toBe(0.42);
    expect(glowStep([true, true, true, true])).toBe(0.55);
  });

  it('swells about 12% over 220 ms and settles back to exactly 1', () => {
    expect(notchSwell(0)).toBe(1);
    expect(notchSwell(110)).toBeCloseTo(1.12);
    expect(notchSwell(220)).toBe(1);
    expect(notchSwell(Number.POSITIVE_INFINITY)).toBe(1);
    expect(notchSwell(-5)).toBe(1);
  });
});

describe('saving up you can see: when the notches pulse', () => {
  it('never pulses for gold already saved when the launcher is first seen', () => {
    const m = new BarMilestones();
    expect(run(m, 'squirter', 0.8, 2000)).toEqual([]);
    expect(m.fired).toEqual([true, true, true, false]);
    expect(run(m, 'squirter', 0.95, 500)).toEqual([90]);
  });

  it('pulses each notch once a launcher, low to high and apart, as the gold passes it', () => {
    const m = new BarMilestones();
    run(m, 'squirter', 0.1, 100);
    const got: number[] = [];
    let t = 0;
    for (; t < 400; t += 16) {
      const n = m.step('squirter', 1, 1, 16, false);
      if (n !== null) got.push(t);
    }
    expect(got.length).toBe(4);
    for (let i = 1; i < got.length; i++)
      expect((got[i] ?? 0) - (got[i - 1] ?? 0)).toBeGreaterThanOrEqual(MILESTONE.gapMs - 16);
    expect(run(m, 'squirter', 0.3, 500)).toEqual([]);
    expect(run(m, 'squirter', 1, 500)).toEqual([]);
  });

  it('waits while the stage is taken or the bar is aside, then pulses what was passed', () => {
    const m = new BarMilestones();
    run(m, 'squirter', 0, 100);
    expect(run(m, 'squirter', 0.6, 1000, true)).toEqual([]);
    expect(run(m, 'squirter', 0.6, 1000)).toEqual([25, 50]);
  });

  it('starts again for the next launcher after a purchase, never at once', () => {
    const m = new BarMilestones();
    run(m, 'squirter', 0.95, 100);
    // The purchase: the next launcher, the bar drained to what is left over.
    expect(m.step('bubble_blitz', 0, 0, 16, false, 0.1)).toBeNull();
    expect(run(m, 'bubble_blitz', 0.3, MILESTONE.afterChangeMs - 40)).toEqual([]);
    expect(run(m, 'bubble_blitz', 0.3, 400)).toEqual([25]);
  });

  it('never pulses the notches the gold left over after a purchase is already past', () => {
    const m = new BarMilestones();
    run(m, 'squirter', 0.95, 100);
    // A rich purse: the next launcher's bar pours back in over a share its gold already passed.
    expect(m.step('bubble_blitz', 0, 0, 16, false, 1)).toBeNull();
    expect(run(m, 'bubble_blitz', 1, 2000)).toEqual([]);
    expect(m.fired).toEqual([true, true, true, true]);
  });

  it('follows the gold the bar draws, not the gold in the bank', () => {
    const m = new BarMilestones();
    run(m, 'squirter', 0, 100);
    expect(run(m, 'squirter', 0.6, 500, false, 0.2)).toEqual([]);
    expect(run(m, 'squirter', 0.6, 500, false, 0.3)).toEqual([25]);
  });
});
