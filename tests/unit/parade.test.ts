import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { Breadcrumbs } from '../../src/scenes/map/breadcrumbs';
import {
  PARADE_BOB_PX,
  PARADE_GAP,
  PARADE_MAX,
  PARADE_SCALE,
  followDistance,
  followerHeight,
  hiddenCount,
  paradeBob,
  paradeOrder,
  rescuedIds,
} from '../../src/scenes/map/paradeRules';

describe('Breadcrumbs', () => {
  const down = { x: 0, y: 1 };

  it('seeds a straight tail behind the start', () => {
    const trail = new Breadcrumbs({ x: 100, y: 100 }, down, 200);
    const behind = trail.pointBehind({ x: 100, y: 100 }, 92);
    expect(behind.x).toBeCloseTo(100);
    expect(behind.y).toBeCloseTo(192);
  });

  it('follows the path she walked, round a corner', () => {
    const trail = new Breadcrumbs({ x: 0, y: 0 }, { x: -1, y: 0 }, 0);
    for (let x = 6; x <= 300; x += 6) trail.push({ x, y: 0 });
    for (let y = 6; y <= 300; y += 6) trail.push({ x: 300, y });
    const head = { x: 300, y: 300 };
    // 100 px behind is straight up the second leg; 400 px behind has gone round the corner.
    expect(trail.pointBehind(head, 100)).toEqual({ x: 300, y: 200 });
    const round = trail.pointBehind(head, 400);
    expect(round.y).toBeCloseTo(0);
    expect(round.x).toBeCloseTo(200);
  });

  it('only keeps a crumb once she has moved a step', () => {
    const trail = new Breadcrumbs({ x: 0, y: 0 }, down, 0, 6);
    const before = trail.length;
    trail.push({ x: 1, y: 0 });
    trail.push({ x: 2, y: 0 });
    expect(trail.length).toBe(before);
    trail.push({ x: 7, y: 0 });
    expect(trail.length).toBe(before + 1);
  });

  it('forgets crumbs past its longest length', () => {
    const trail = new Breadcrumbs({ x: 0, y: 0 }, down, 0, 6, 120);
    for (let x = 6; x <= 3000; x += 6) trail.push({ x, y: 0 });
    expect(trail.length).toBeLessThan(40);
  });

  it('returns the oldest crumb when the trail is shorter than the distance', () => {
    const trail = new Breadcrumbs({ x: 0, y: 0 }, down, 0);
    expect(trail.pointBehind({ x: 0, y: 0 }, 500)).toEqual({ x: 0, y: 0 });
  });
});

describe('the parade', () => {
  const ids = MAP_PLACES.map((p) => p.id);

  it('rescued places are those with three stars, in journey order', () => {
    const stars: Record<string, number> = {
      [ids[0] as string]: 3,
      [ids[1] as string]: 2,
      [ids[2] as string]: 3,
    };
    expect(rescuedIds((id) => stars[id] ?? 0)).toEqual([ids[0], ids[2]]);
  });

  it('draws at most six, newest first, and counts the rest', () => {
    const rescued = ids.slice(0, 10);
    const order = paradeOrder(rescued);
    expect(order).toHaveLength(PARADE_MAX);
    expect(order[0]).toBe(ids[9]);
    expect(order[PARADE_MAX - 1]).toBe(ids[4]);
    expect(hiddenCount(rescued)).toBe(4);
    expect(hiddenCount(ids.slice(0, 3))).toBe(0);
  });

  it('stands each follower a gap further back and 45% of Granny tall', () => {
    expect(followDistance(0)).toBe(PARADE_GAP);
    expect(followDistance(2)).toBe(PARADE_GAP * 3);
    expect(followerHeight(120)).toBeCloseTo(120 * PARADE_SCALE);
    expect(PARADE_SCALE).toBe(0.45);
  });

  it('bobs within its range and out of step from one follower to the next', () => {
    for (let t = 0; t < 2000; t += 37) {
      expect(paradeBob(t, 0)).toBeLessThanOrEqual(PARADE_BOB_PX);
      expect(paradeBob(t, 3)).toBeGreaterThanOrEqual(0);
    }
    expect(paradeBob(100, 0)).not.toBeCloseTo(paradeBob(100, 1));
  });
});

describe('freed versus passed', () => {
  const ids = MAP_PLACES.map((p) => p.id);
  it('only three-star places are in the parade and counter', () => {
    const stars: Record<string, number> = {};
    stars[ids[0] as string] = 3;
    stars[ids[1] as string] = 1;
    stars[ids[2] as string] = 2;
    expect(rescuedIds((id) => stars[id] ?? 0)).toEqual([ids[0] as string]);
  });
});
