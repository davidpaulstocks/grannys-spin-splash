import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { MAP_ART, MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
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
});
