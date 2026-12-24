import { describe, expect, it } from 'vitest';

import {
  keepAlways,
  keptPlaces,
  keysToRelease,
} from '../../src/scenes/carnival/release/releaseRules';

describe('what a world change lets go of', () => {
  it('keeps the world in play and the next one', () => {
    expect([...keptPlaces(['garden', 'kitchen', 'workshop'], 'kitchen')]).toEqual([
      'kitchen',
      'workshop',
    ]);
    expect([...keptPlaces(['garden', 'kitchen'], 'kitchen')]).toEqual(['kitchen']);
  });
  it('releases what only other worlds ask for, and only if it is loaded', () => {
    const wanted = new Set(['visitor_cat', 'world_kitchen_bg_tall']);
    const present = new Set(['visitor_cat', 'world_garden_bg_tall', 'visitor_crow_dive']);
    const gone = keysToRelease(
      [
        'visitor_cat',
        'world_garden_bg_tall',
        'world_garden_bg_tall',
        'visitor_crow_dive',
        'visitor_owl',
      ],
      wanted,
      (k) => present.has(k),
    );
    expect(gone.sort()).toEqual(['visitor_crow_dive', 'world_garden_bg_tall']);
  });
  it('never lets go of a singer or a world thumbnail', () => {
    expect(keepAlways('carn_leader_garden')).toBe(true);
    expect(keepAlways('carn_leader_sad_disco')).toBe(true);
    expect(keepAlways('world_garden_thumb')).toBe(true);
    expect(keepAlways('world_garden_bg_tall')).toBe(false);
    expect(keysToRelease(['carn_leader_garden'], new Set(), () => true)).toEqual([]);
  });
});
