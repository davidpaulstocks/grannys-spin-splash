import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  MAP_ART,
  MAP_ART_WIDE,
  MAP_PLACES,
  MAP_PLACES_WIDE,
} from '../../src/entities/world/mapPlaces.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';

describe('the painted map', () => {
  it('has every world exactly once', () => {
    const ids = MAP_PLACES.map((place) => place.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(WORLD_DEFS.map((world) => world.id).sort());
  });

  it('starts in the garden at the bottom and climbs to the space station at the top', () => {
    expect(MAP_PLACES[0]?.id).toBe('garden');
    expect(MAP_PLACES[MAP_PLACES.length - 1]?.id).toBe('space');
    for (let i = 1; i < MAP_PLACES.length; i++) {
      expect(MAP_PLACES[i]?.y).toBeLessThan(MAP_PLACES[i - 1]?.y ?? 0);
    }
  });

  it('keeps every place inside the picture', () => {
    for (const place of MAP_PLACES) {
      expect(place.x).toBeGreaterThan(0.1);
      expect(place.x).toBeLessThan(0.9);
      expect(place.y).toBeGreaterThan(0);
      expect(place.y).toBeLessThan(1);
    }
  });

  it('agrees with the size the stitcher wrote', () => {
    const written = JSON.parse(readFileSync('public/sprites/map/map.json', 'utf8')) as {
      width: number;
      height: number;
      slices: number[];
    };
    expect(written.width).toBe(MAP_ART.width);
    expect(written.height).toBe(MAP_ART.height);
    expect(written.slices).toEqual([...MAP_ART.slices]);
  });

  it('has a wide map of the same journey, running left to right', () => {
    expect(MAP_PLACES_WIDE.map((place) => place.id)).toEqual(MAP_PLACES.map((place) => place.id));
    for (let i = 1; i < MAP_PLACES_WIDE.length; i++) {
      expect(MAP_PLACES_WIDE[i]?.x).toBeGreaterThan(MAP_PLACES_WIDE[i - 1]?.x ?? 1);
    }
    for (const place of MAP_PLACES_WIDE) {
      expect(place.y).toBeGreaterThan(0.2);
      expect(place.y).toBeLessThan(0.72);
    }
    const written = JSON.parse(readFileSync('public/sprites/map/mapwide.json', 'utf8')) as {
      width: number;
      height: number;
      slices: number[];
    };
    expect(written.width).toBe(MAP_ART_WIDE.width);
    expect(written.height).toBe(MAP_ART_WIDE.height);
    expect(written.slices).toEqual([...MAP_ART_WIDE.slices]);
  });
});
