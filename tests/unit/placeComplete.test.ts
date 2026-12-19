import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { rideLength } from '../../src/scenes/concert/bus/busTimeline';
import {
  LINGER,
  MEDAL_PALETTE,
  MILESTONES,
  ROAD,
  STRIP,
} from '../../src/scenes/concert/complete/complete.data';
import {
  badgeText,
  beatLayout,
  beatPlan,
  isMilestone,
  lingerMs,
  medalColourName,
  PLACE_TOTAL,
  placeIdAt,
  placeNumber,
  scoopProgress,
  seeded,
  slotCountFor,
  slotWidth,
  animalsWanted,
  slotLook,
  stripHasMore,
  stripSlots,
} from '../../src/scenes/concert/complete/completeRules';

/** A ride's length with the beat standing in for its first phase, as `TourBus` runs it. */
function rideWithBeat(n: number, first: boolean, chest = false): number {
  const base = rideLength(chest, first);
  const phases = first ? (chest ? 1000 : 1200) : chest ? 600 : 700;
  return base - phases + lingerMs(n);
}

describe('place numbers and milestones', () => {
  it('numbers the journey 1 to 25', () => {
    expect(PLACE_TOTAL).toBe(25);
    expect(placeNumber(MAP_PLACES[0]?.id ?? '')).toBe(1);
    expect(placeNumber(MAP_PLACES[24]?.id ?? '')).toBe(25);
    expect(placeNumber('nowhere')).toBe(0);
    expect(placeIdAt(2)).toBe(MAP_PLACES[1]?.id);
    expect(placeIdAt(26)).toBeNull();
    expect(badgeText(2)).toBe('2 / 25');
  });

  it('marks places 5, 10, 15, 20 and 25 as milestones', () => {
    expect(MILESTONES).toEqual([5, 10, 15, 20, 25]);
    expect(isMilestone(5)).toBe(true);
    expect(isMilestone(6)).toBe(false);
    expect(beatPlan(5).kind).toBe('milestone');
    expect(beatPlan(1).kind).toBe('first');
    expect(beatPlan(2).kind).toBe('normal');
    expect(beatPlan(25).final).toBe(true);
    expect(beatPlan(24).final).toBe(false);
  });

  it('throws more for a milestone and fewer on a phone', () => {
    expect(beatPlan(5).bursts).toBeGreaterThan(beatPlan(2).bursts);
    expect(beatPlan(5).pieces).toBeGreaterThan(beatPlan(2).pieces);
    expect(beatPlan(2, true).pieces).toBeLessThan(beatPlan(2).pieces);
  });
});

describe('the beat length', () => {
  it('is a stamp of about 1.2 seconds for the first places, crisper later, longer at a milestone', () => {
    expect(lingerMs(1)).toBe(LINGER.first);
    expect(lingerMs(1)).toBeGreaterThanOrEqual(lingerMs(2));
    expect(lingerMs(2)).toBeGreaterThan(lingerMs(4));
    expect(lingerMs(5)).toBe(lingerMs(4) + LINGER.milestoneExtra);
  });

  it('keeps places 1 to 3 inside the ride budget (the climax before it takes about four seconds)', () => {
    expect(rideWithBeat(1, true)).toBeLessThanOrEqual(5400);
    expect(rideWithBeat(2, false)).toBeLessThanOrEqual(4600);
    expect(rideWithBeat(3, false)).toBeLessThanOrEqual(4600);
    expect(rideWithBeat(1, true, true)).toBeLessThanOrEqual(5400);
  });
});

describe('the progress strip', () => {
  it('shows the places behind in medals, the one just restored, the next and sketches ahead', () => {
    const slots = stripSlots(6);
    expect(slots).toHaveLength(STRIP.slots);
    expect(slots.map((s) => s.state)).toEqual([
      'done',
      'done',
      'done',
      'now',
      'next',
      'sketch',
      'sketch',
      'sketch',
      'sketch',
    ]);
    expect(slots[3]?.number).toBe(6);
    expect(slots[0]?.number).toBe(3);
  });

  it('fades the sketched places toward the horizon but never to nothing', () => {
    const slots = stripSlots(1).filter((s) => s.state === 'sketch');
    for (let i = 1; i < slots.length; i++) {
      expect(slots[i]?.alpha ?? 0).toBeLessThanOrEqual(slots[i - 1]?.alpha ?? 1);
    }
    expect(Math.min(...slots.map((s) => s.alpha))).toBeGreaterThanOrEqual(STRIP.minFade);
  });

  it('starts at place 1 for the first place and ends at 25 for the last', () => {
    expect(stripSlots(1)[0]?.number).toBe(1);
    expect(stripSlots(1)[0]?.state).toBe('now');
    const last = stripSlots(25);
    expect(last[last.length - 1]?.number).toBe(25);
    expect(last.every((s) => s.state !== 'sketch')).toBe(true);
    expect(stripHasMore(1)).toBe(true);
    expect(stripHasMore(25)).toBe(false);
  });

  it('never repeats or skips a place', () => {
    for (let n = 1; n <= PLACE_TOTAL; n++) {
      const numbers = stripSlots(n).map((s) => s.number);
      numbers.forEach((v, i) => i > 0 && expect(v).toBe((numbers[i - 1] ?? 0) + 1));
      expect(numbers).toContain(n);
    }
  });

  it('shows as many animals as fit at 52 px or more, never fewer than five', () => {
    expect(slotCountFor(414)).toBe(5);
    expect(slotCountFor(360)).toBeGreaterThanOrEqual(5);
    expect(slotCountFor(1280)).toBe(11);
    for (const w of [314, 360, 414, 720, 1040, 1280, 1560]) {
      const count = slotCountFor(w);
      expect(count % 2).toBe(1);
      if (count > 5) expect(slotWidth(w, count)).toBeGreaterThanOrEqual(STRIP.minSlot);
    }
  });

  it('windows any count around the place, never past either end, and flags milestones', () => {
    for (const count of [5, 7, 9, 11]) {
      for (let n = 1; n <= PLACE_TOTAL; n++) {
        const slots = stripSlots(n, count);
        expect(slots).toHaveLength(count);
        expect(slots.map((s) => s.number)).toContain(n);
        expect(slots[0]?.number).toBeGreaterThanOrEqual(1);
      }
    }
    expect(stripSlots(10, 7).find((s) => s.number === 10)?.milestone).toBe(true);
    expect(stripSlots(10, 7).find((s) => s.number === 9)?.milestone).toBe(false);
  });

  it('wants pictures only for rescued places and the one just completed, never the next or later', () => {
    const wanted = animalsWanted(stripSlots(6, 9));
    expect(wanted).toHaveLength(4);
    expect(wanted).not.toContain(stripSlots(6, 9).find((s) => s.state === 'next')?.placeId);
    expect(animalsWanted(stripSlots(1, 11))).toHaveLength(1);
  });

  it('draws the next place as an empty ring and later ones as dots, never a silhouette', () => {
    const looks = stripSlots(6).map((s) => slotLook(s));
    expect(looks).toEqual([
      'animal',
      'animal',
      'animal',
      'animal',
      'ring',
      'dot',
      'dot',
      'dot',
      'dot',
    ]);
  });

  it('sizes a slot to fit the screen', () => {
    expect(slotWidth(1280)).toBe(STRIP.maxSlot);
    expect(
      slotWidth(720) * (STRIP.slots + STRIP.dotsSlots) + STRIP.platePad * 2,
    ).toBeLessThanOrEqual(720 - STRIP.sideMargin * 2);
  });
});

const SIDEWAYS = { left: 0, right: 1280, top: 0, portrait: false };
const UPRIGHT = { left: 280, right: 1000, top: -280, portrait: true };

describe('the beat layout', () => {
  const screens = [
    { left: 0, right: 1280, top: 0, portrait: false },
    { left: -140, right: 1420, top: 0, portrait: false },
    { left: 280, right: 1000, top: -280, portrait: true },
    { left: 140, right: 1140, top: -200, portrait: true },
  ];
  for (const s of screens) {
    it(`keeps every piece on a ${s.portrait ? 'upright' : 'sideways'} screen ${s.right - s.left} wide`, () => {
      const l = beatLayout(s);
      for (const p of [l.medal, l.banner, l.badge, l.stars, l.chip]) {
        expect(p.x).toBeGreaterThan(s.left);
        expect(p.x).toBeLessThan(s.right);
        expect(p.y).toBeGreaterThan(s.top + 56);
      }
      expect(l.banner.maxWidth).toBeLessThanOrEqual(s.right - s.left);
    });
  }

  it('stands pieces in a row sideways and a stack upright', () => {
    const side = beatLayout(SIDEWAYS);
    expect(side.medal.y).toBe(side.banner.y);
    const up = beatLayout(UPRIGHT);
    expect(up.medal.y).toBeLessThan(up.banner.y);
    expect(up.banner.y).toBeLessThan(up.chip.y);
  });
});

describe('the road and the medals', () => {
  it('strews coins along the road, none beside the chest', () => {
    expect(scoopProgress(null)).toHaveLength(ROAD.scoops);
    const stop = 0.5;
    for (const p of scoopProgress(stop))
      expect(Math.abs(p - stop)).toBeGreaterThan(ROAD.chestClear);
    const all = scoopProgress(null);
    expect([...all].sort((a, b) => a - b)).toEqual(all);
  });

  it('cycles the hero colours for the medals', () => {
    expect(medalColourName(1)).toBe(MEDAL_PALETTE[0]);
    expect(medalColourName(1 + MEDAL_PALETTE.length)).toBe(MEDAL_PALETTE[0]);
    expect(medalColourName(2)).not.toBe(medalColourName(1));
  });

  it('makes the same confetti every time', () => {
    expect(seeded(3)).toBe(seeded(3));
    expect(seeded(3)).not.toBe(seeded(4));
    expect(seeded(7)).toBeGreaterThanOrEqual(0);
    expect(seeded(7)).toBeLessThan(1);
  });
});
