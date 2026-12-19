import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { BUS_MAP, FIRST_RIDE_MAX_MS, RIDE_MAX_MS } from '../../src/scenes/concert/bus/busMap.data';
import {
  buildBusRoute,
  busMapModel,
  routeAngle,
  routePanels,
  routePoint,
  routeScroll,
} from '../../src/scenes/concert/bus/busMapRoute';
import { mapSaveFor } from '../../src/scenes/concert/bus/busMapSave';
import { rideLength, skipAllowed } from '../../src/scenes/concert/bus/busTimeline';
import { breakPadlock } from '../../src/scenes/concert/concertState';
import { placeLookFor } from '../../src/scenes/map/placeStates';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

const SIZES = [
  { name: 'sideways', size: { width: 1280, height: 720 }, portrait: false, window: 1280 },
  { name: 'wide screen', size: { width: 1560, height: 720 }, portrait: false, window: 1560 },
  { name: 'upright', size: { width: 720, height: 1280 }, portrait: true, window: 1280 },
  { name: 'tablet upright', size: { width: 1040, height: 1280 }, portrait: true, window: 1280 },
] as const;

describe('the bus route on the painted map', () => {
  for (const s of SIZES) {
    describe(s.name, () => {
      const model = busMapModel(s.size, s.portrait);

      it('runs from beside the place just left to beside the next, along the road', () => {
        const route = buildBusRoute(model, 'garden', 'kitchen', false, s.window);
        expect(route).not.toBeNull();
        if (!route) return;
        expect(routePoint(route, 0)).toEqual(route.start);
        const end = routePoint(route, 1);
        expect(end.x).toBeCloseTo(route.end.x, 3);
        expect(end.y).toBeCloseTo(route.end.y, 3);
        expect(route.length).toBeGreaterThan(150);
        // The bus is parked beside the landmark, not on it.
        const garden = model.places.find((p) => p.id === 'garden');
        expect(
          Math.hypot(route.start.x - (garden?.x ?? 0), route.start.y - (garden?.y ?? 0)),
        ).toBeGreaterThan(40);
      });

      it('moves steadily forward by distance', () => {
        const route = buildBusRoute(model, 'garden', 'kitchen', false, s.window);
        if (!route) throw new Error('no route');
        let last = routePoint(route, 0);
        let travelled = 0;
        for (let i = 1; i <= 20; i++) {
          const here = routePoint(route, i / 20);
          travelled += Math.hypot(here.x - last.x, here.y - last.y);
          last = here;
        }
        expect(travelled).toBeCloseTo(route.length, 0);
      });

      it('keeps the camera inside the map and on the places at both ends', () => {
        for (let i = 0; i < MAP_PLACES.length - 1; i++) {
          const a = MAP_PLACES[i]?.id ?? '';
          const b = MAP_PLACES[i + 1]?.id ?? '';
          const route = buildBusRoute(model, a, b, false, s.window);
          if (!route) throw new Error(`no route ${a}`);
          for (let t = 0; t <= 10; t++) {
            const scroll = routeScroll(route, t / 10);
            expect(scroll).toBeGreaterThanOrEqual(route.scrollMin);
            expect(scroll).toBeLessThanOrEqual(route.scrollMax);
          }
        }
      });

      it('wants only the panels near the road (never all of the map for a short ride)', () => {
        const route = buildBusRoute(model, 'office', 'stadium', false, s.window);
        if (!route) throw new Error('no route');
        const panels = routePanels(route);
        expect(panels.length).toBeGreaterThan(0);
        expect(panels.length).toBeLessThan(model.slices.length);
      });

      it('stands a chest on the road with the bus stopping short of it', () => {
        const route = buildBusRoute(model, 'cricket', 'car', true, s.window);
        if (!route || route.chest === null || route.stopAt === null) throw new Error('no chest');
        const stop = routePoint(route, route.stopAt);
        const gap = Math.hypot(route.chest.x - stop.x, route.chest.y - stop.y);
        expect(route.stopAt).toBeGreaterThan(0);
        expect(route.stopAt).toBeLessThan(BUS_MAP.chestAt);
        expect(gap).toBeGreaterThan(70);
      });

      it('drives off the end after the last place', () => {
        const route = buildBusRoute(model, 'space', null, false, s.window);
        if (!route) throw new Error('no route');
        expect(route.toIsPlace).toBe(false);
        expect(route.length).toBeGreaterThan(BUS_MAP.exitPx * 0.8);
      });
    });
  }

  it('is null for a place that is not on the map', () => {
    const model = busMapModel({ width: 1280, height: 720 }, false);
    expect(buildBusRoute(model, 'nowhere', 'garden', false, 1280)).toBeNull();
  });

  it('turns to face the way it travels', () => {
    const model = busMapModel({ width: 1280, height: 720 }, false);
    const route = buildBusRoute(model, 'garden', 'kitchen', false, 1280);
    if (!route) throw new Error('no route');
    const a = routeAngle(route, 0.5);
    expect(Math.abs(a)).toBeLessThanOrEqual(Math.PI);
    const tall = buildBusRoute(
      busMapModel({ width: 720, height: 1280 }, true),
      'garden',
      'kitchen',
      false,
      1280,
    );
    if (!tall) throw new Error('no route');
    // The tall map's first road runs right to left.
    expect(Math.cos(routeAngle(tall, 0.5))).toBeLessThan(0);
  });
});

describe('the ride timeline', () => {
  it('is no longer than the limit, with or without a chest', () => {
    expect(rideLength(false)).toBeLessThanOrEqual(RIDE_MAX_MS);
    expect(rideLength(true)).toBeLessThanOrEqual(RIDE_MAX_MS);
    // Shortened 2026-12-19 for the faster opening, but never under 3 s so the bus stays readable.
    expect(rideLength(false)).toBeGreaterThanOrEqual(3000);
  });

  it('is about 3.5 to 5.4 seconds the first time (before the beat replaces its linger) and 3 to 4 after', () => {
    expect(rideLength(false, true)).toBeGreaterThanOrEqual(3500);
    expect(rideLength(false, true)).toBeLessThanOrEqual(FIRST_RIDE_MAX_MS);
    expect(rideLength(true, true)).toBeLessThanOrEqual(FIRST_RIDE_MAX_MS);
    expect(rideLength(false)).toBeLessThanOrEqual(4000);
  });

  it('speeds up on a press from 0.3 seconds in (the rewards are granted as the ride opens)', () => {
    expect(skipAllowed(299, true)).toBe(false);
    expect(skipAllowed(300, true)).toBe(true);
    expect(skipAllowed(299, false)).toBe(false);
    expect(skipAllowed(300, false)).toBe(true);
  });
});

describe('the save the map is drawn from', () => {
  function freed(n: number): SaveData {
    localStorage.clear();
    let save: SaveData = new SaveManager().load();
    for (const place of MAP_PLACES.slice(0, n)) {
      for (let i = 0; i < 3; i++) save = breakPadlock(save, place.id);
    }
    return save;
  }

  it('shows every freed place restored, the next one as next and the rest as later', () => {
    const save = mapSaveFor(freed(2));
    expect(placeLookFor(save, 'garden')).toBe('done');
    expect(placeLookFor(save, 'kitchen')).toBe('done');
    expect(placeLookFor(save, 'workshop')).toBe('next');
    expect(placeLookFor(save, 'toyshop')).toBe('later');
  });
});
