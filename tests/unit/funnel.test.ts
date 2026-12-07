import { describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { GIGS_PER_VENUE } from '../../src/entities/world/gigs.data';
import { gigBucket, purchaseBucket } from '../../src/systems/funnel';

describe('the funnel reported to Poki', () => {
  it('names the Garden gig by gig and every other world as one bucket', () => {
    expect(gigBucket('garden', 0)).toBe('garden-1');
    expect(gigBucket('garden', 7)).toBe('garden-8');
    expect(gigBucket('kitchen', 4)).toBe('kitchen');
    expect(gigBucket('mountains', 2)).toBe('later');
  });

  it('never makes more than a short, fixed list of names (Poki stops building funnels past its cap)', () => {
    const names = new Set<string>();
    for (const world of WORLD_DEFS) {
      for (let gig = 0; gig < GIGS_PER_VENUE; gig++) names.add(gigBucket(world.id, gig));
    }
    for (let bought = 1; bought <= 80; bought++) names.add(purchaseBucket(bought));
    expect(names.size).toBeLessThanOrEqual(20);
  });

  it('names the first three purchases and lumps the rest', () => {
    expect([1, 2, 3, 4, 50].map(purchaseBucket)).toEqual([
      'first',
      'second',
      'third',
      'later',
      'later',
    ]);
  });
});
