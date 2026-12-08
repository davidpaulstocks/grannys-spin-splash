import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { along, buildMapModel, maxScroll, scrollToPlace } from '../../src/scenes/map/mapModel';
import {
  ELASTIC_LIMIT,
  ELASTIC_RESIST,
  dotLight,
  dragScroll,
  hopHeight,
  restoredRadius,
  roadDotCount,
  roadDots,
  roadPoint,
  springBack,
} from '../../src/scenes/map/mapRules';

describe('the map model', () => {
  it('lays the tall map out to the view width, slices end to end from the top', () => {
    const model = buildMapModel(false, { width: 720, height: 1558 });
    expect(model.thickness).toBeCloseTo(720);
    expect(model.slices[0]?.offset).toBe(0);
    let end = 0;
    for (const slice of model.slices) {
      expect(slice.offset).toBeCloseTo(end);
      end += slice.length;
    }
    expect(end).toBeCloseTo(model.length);
    expect(model.places).toHaveLength(MAP_PLACES.length);
    expect(along(model, { x: 3, y: 9 })).toBe(9);
  });

  it('lays the wide map out to the view height, slices end to end from the left', () => {
    const model = buildMapModel(true, { width: 1280, height: 720 });
    expect(model.thickness).toBeCloseTo(720);
    expect(model.length).toBeGreaterThan(1280);
    expect(model.slices.at(-1)?.offset).toBeGreaterThan(0);
    expect(along(model, { x: 3, y: 9 })).toBe(3);
    const garden = model.places[0];
    const space = model.places.at(-1);
    expect(garden?.x).toBeLessThan(space?.x ?? 0);
  });

  it('scrolls to a place within the map', () => {
    const model = buildMapModel(false, { width: 720, height: 1558 });
    const none = { start: 0, end: 0 };
    const max = maxScroll(model, 1558, none);
    expect(max).toBeGreaterThan(0);
    expect(scrollToPlace(model, 0, 1558, 0.5, none)).toBeCloseTo(0);
    expect(scrollToPlace(model, model.length, 1558, 0.5, none)).toBe(max);
    expect(scrollToPlace(model, 3000, 1558, 0.5, none)).toBeCloseTo(3000 - 779);
  });

  it('lets the map scroll a little past each end when it is padded', () => {
    const model = buildMapModel(true, { width: 1280, height: 720 });
    const pad = { start: 150, end: 60 };
    expect(maxScroll(model, 1280, pad)).toBe(maxScroll(model, 1280, { start: 0, end: 0 }) + 60);
    expect(scrollToPlace(model, 0, 1280, 0.5, pad)).toBe(-150);
  });
});

describe('the map rules', () => {
  it('scales the colour around a place by its stars', () => {
    expect(restoredRadius(0, 1)).toBe(0);
    expect(restoredRadius(1, 1)).toBeCloseTo(340 * 0.7);
    expect(restoredRadius(2, 1)).toBeCloseTo(340 * 0.85);
    expect(restoredRadius(3, 0.5)).toBeCloseTo(170);
    expect(restoredRadius(9, 1)).toBe(340);
  });

  it('drags at full speed inside the map and gives softly past an end', () => {
    expect(dragScroll(100, 50, 1000)).toBe(150);
    expect(dragScroll(10, -30, 1000)).toBeCloseTo(-20 * ELASTIC_RESIST);
    expect(dragScroll(1000, 100, 1000)).toBeCloseTo(1000 + 100 * ELASTIC_RESIST);
    expect(dragScroll(0, -10000, 1000)).toBe(-ELASTIC_LIMIT);
  });

  it('comes back across an end at full speed once the finger reverses', () => {
    const over = dragScroll(0, -100, 1000);
    expect(over).toBeLessThan(0);
    const back = dragScroll(over, 100 + 40, 1000);
    expect(back).toBeCloseTo(40);
  });

  it('springs an over-scrolled map home without overshooting', () => {
    let offset = -80;
    for (let i = 0; i < 60; i++) {
      offset = springBack(offset, 1000, 16);
      expect(offset).toBeLessThanOrEqual(0);
    }
    expect(offset).toBe(0);
    expect(springBack(500, 1000, 16)).toBe(500);
    expect(springBack(1090, 1000, 16)).toBeLessThan(1090);
  });

  it('draws the road as a curve from one place to the next with dots between them', () => {
    const a = { x: 100, y: 800 };
    const b = { x: 500, y: 400 };
    expect(roadPoint(a, b, 0)).toEqual(a);
    expect(roadPoint(a, b, 1)).toEqual(b);
    const dots = roadDots(a, b);
    expect(dots).toHaveLength(roadDotCount(a, b));
    expect(dots.length).toBeGreaterThanOrEqual(5);
    for (const dot of dots) {
      expect(Math.hypot(dot.x - a.x, dot.y - a.y)).toBeGreaterThan(10);
      expect(Math.hypot(dot.x - b.x, dot.y - b.y)).toBeGreaterThan(10);
    }
  });

  it('lights the dots in turn along the road', () => {
    expect(dotLight(0, 8, 0)).toBe(0);
    expect(dotLight(7, 8, 1)).toBe(1);
    expect(dotLight(0, 8, 0.5)).toBe(1);
    expect(dotLight(7, 8, 0.5)).toBe(0);
  });

  it('hops from the ground and back to it', () => {
    expect(hopHeight(0, 5, 30)).toBeCloseTo(0);
    expect(hopHeight(1, 5, 30)).toBeCloseTo(0);
    expect(hopHeight(0.1, 5, 30)).toBeCloseTo(30);
  });
});
