import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { padlockMilestones, seatsFor } from '../../src/scenes/concert/concertRules';
import { STALL_HARD_MS } from '../../src/scenes/concert/mercy/stall.data';
import { StallClock } from '../../src/scenes/concert/mercy/stallRules';
import { padlockWaiting } from '../../src/scenes/concert/padlockRules';
import {
  padlockNeeds,
  pickObjective,
  type ObjectiveInputs,
} from '../../src/scenes/concert/teach/objective';

const FRAME_MS = 100;
const LIMIT_MS = 30_000;

/** A player who has seated the band up to the padlock's mark, then stalls with a flat bank and no steering. */
function stallAt(placeId: string, padlock: number, buyAtMs: number | null): number | null {
  const total = seatsFor(placeId);
  const mark = padlockMilestones(total, placeId)[padlock];
  let seated = mark;
  const clock = new StallClock();
  for (let t = 0; t < 120_000; t += FRAME_MS) {
    if (buyAtMs !== null && t === buyAtMs && seated < total) {
      seated++;
      clock.purchased();
    }
    const waiting = padlockWaiting(total, seated, padlock, placeId);
    const v = clock.tick({ dtMs: FRAME_MS, counting: true, waiting, padlock, seated });
    if (v.forced) return t;
  }
  return null;
}

describe('stall breaker simulation', () => {
  it('breaks within 30 s in every place for every padlock when nothing is bought', () => {
    for (const place of MAP_PLACES) {
      for (const padlock of [0, 1, 2]) {
        const at = stallAt(place.id, padlock, null);
        expect(at, `${place.id} padlock ${padlock}`).not.toBeNull();
        expect(at ?? Infinity).toBeLessThanOrEqual(LIMIT_MS);
      }
    }
  });

  it('a purchase during the stall starts the forgiving wait over but never passes the hard cap', () => {
    for (const place of MAP_PLACES) {
      for (const padlock of [0, 1]) {
        const at = stallAt(place.id, padlock, 20_000);
        expect(at, `${place.id} padlock ${padlock}`).not.toBeNull();
        expect(at ?? Infinity).toBeLessThanOrEqual(STALL_HARD_MS + FRAME_MS);
      }
    }
  });

  it('keeps counting through repeated purchases', () => {
    const clock = new StallClock();
    let forcedAt: number | null = null;
    for (let t = 0; t < 100_000 && forcedAt === null; t += FRAME_MS) {
      if (t % 10_000 === 0 && t > 0) clock.purchased();
      const v = clock.tick({
        dtMs: FRAME_MS,
        counting: true,
        waiting: true,
        padlock: 0,
        seated: 5,
      });
      if (v.forced) forcedAt = t;
    }
    expect(forcedAt ?? Infinity).toBeLessThanOrEqual(STALL_HARD_MS + FRAME_MS);
  });

  it('a new padlock starts a new clock', () => {
    const clock = new StallClock();
    for (let t = 0; t < 26_000; t += FRAME_MS)
      clock.tick({ dtMs: FRAME_MS, counting: true, waiting: true, padlock: 0, seated: 5 });
    const v = clock.tick({ dtMs: FRAME_MS, counting: true, waiting: true, padlock: 1, seated: 5 });
    expect(v.forced).toBe(false);
  });
});

describe('what a waiting padlock needs', () => {
  const spot = (id: string, x: number, radius: number, speed: number) => ({
    id,
    x,
    y: 0,
    radius,
    speed,
  });
  const base: ObjectiveInputs = {
    playMs: 120_000,
    popups: [],
    chair: { x: 900, y: 0, radius: 50 },
    prize: null,
    stopped: [],
    from: { x: 0, y: 0 },
    keep: null,
  };

  it('points at the small quiet violin, never the big full-speed instrument', () => {
    const wall = [spot('big', 10, 90, 100), spot('violin', 500, 30, 5)];
    const needs = padlockNeeds(wall);
    expect(needs.map((s) => s.id)).toEqual(['violin']);
    const o = pickObjective({ ...base, stopped: needs, padlockFirst: true });
    expect(o?.kind).toBe('instrument');
    expect(o?.id).toBe('violin');
  });

  it('with everything playing, the lowest-charge one; none when all are full', () => {
    const wall = [spot('a', 0, 40, 90), spot('b', 100, 40, 55), spot('c', 200, 40, 70)];
    expect(padlockNeeds(wall).map((s) => s.id)).toEqual(['b']);
    expect(padlockNeeds([spot('a', 0, 40, 100)])).toEqual([]);
  });

  it('a buyable chair still comes first', () => {
    const o = pickObjective({
      ...base,
      stopped: padlockNeeds([spot('v', 5, 30, 0)]),
      padlockFirst: false,
    });
    expect(o?.kind).toBe('chair');
  });
});
