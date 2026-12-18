import { beforeEach, describe, expect, it } from 'vitest';

import { burstAngles, burstCounts } from '../../src/scenes/concert/seatCelebrationRules';
import { ghostSpot, pickGhostSlot, slotsOf } from '../../src/scenes/concert/ghostSeatRules';
import { ghostSlotFor, planNextGhost, resetGhostPlan } from '../../src/scenes/concert/ghostSlot';

const AREA = { x: 100, y: 100, width: 1000, height: 400 };

describe('pickGhostSlot', () => {
  it('picks the free place farthest from the newcomer, and is deterministic', () => {
    const slots = slotsOf(AREA, 5);
    const a = pickGhostSlot(slots, null, 0);
    const b = pickGhostSlot(slots, null, 0);
    expect(a).toBe(b);
    const newcomer = slots[a === slots.length - 1 ? a - 1 : slots.length - 1];
    const far = Math.hypot(
      (slots[a]?.x ?? 0) - (newcomer?.x ?? 0),
      (slots[a]?.y ?? 0) - (newcomer?.y ?? 0),
    );
    const first = slots[0] ?? { x: 0, y: 0 };
    const lastSlot = slots[4] ?? { x: 0, y: 0 };
    const lastNear = Math.hypot(first.x - lastSlot.x, first.y - lastSlot.y);
    expect(far).toBeGreaterThanOrEqual(lastNear - 1e-6);
  });
  it('never stands where the last ghost stood', () => {
    const slots = slotsOf(AREA, 6);
    const first = pickGhostSlot(slots, null, 0);
    const again = pickGhostSlot(slots, slots[first] ?? null, 50);
    expect(again).not.toBe(first);
  });
  it('copes with one place', () => {
    expect(pickGhostSlot([{ x: 1, y: 1 }], null, 10)).toBe(0);
  });
});

describe('ghost plan', () => {
  beforeEach(() => resetGhostPlan());
  it('defaults to the last place and keeps the planned one for that band size', () => {
    expect(ghostSlotFor('garden', 3)).toBe(3);
    const slot = planNextGhost('garden', AREA, 3);
    expect(ghostSlotFor('garden', 3)).toBe(slot);
    expect(ghostSlotFor('garden', 4)).toBe(4);
    expect(ghostSlotFor('kitchen', 3)).toBe(3);
  });
  it('stands the ghost at the planned slot of the layout', () => {
    const slot = planNextGhost('garden', AREA, 4);
    const at = slotsOf(AREA, 5)[slot];
    expect(ghostSpot(AREA, 4, slot).x).toBeCloseTo(at?.x ?? -1);
  });
});

describe('seat celebration', () => {
  it('has fewer pieces on phones and evenly spread angles', () => {
    expect(burstCounts(true).sparks).toBeLessThan(burstCounts(false).sparks);
    expect(burstCounts(true).sparks + burstCounts(true).coins).toBeLessThan(60);
    const a = burstAngles(4);
    expect((a[1] ?? 0) - (a[0] ?? 0)).toBeCloseTo(Math.PI / 2);
  });
});
