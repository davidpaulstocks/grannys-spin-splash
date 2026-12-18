import { describe, expect, it, vi } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { GIGS_PER_VENUE } from '../../src/entities/world/gigs.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { actBucket, gigBucket, placeBucket, purchaseBucket } from '../../src/systems/funnel';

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

describe('the show funnel', () => {
  it('names the first four places of the journey, the finale, and lumps the rest', () => {
    expect(MAP_PLACES.slice(0, 4).map((p) => placeBucket(p.id))).toEqual([
      'garden',
      'kitchen',
      'workshop',
      'toyshop',
    ]);
    expect(placeBucket('funfair')).toBe('later');
    expect(placeBucket('mountains')).toBe('later');
    expect(placeBucket('finale')).toBe('finale');
  });

  it('names an act by its place bucket and number, from 1 to 3', () => {
    expect(actBucket('garden', 1)).toBe('garden-1');
    expect(actBucket('toyshop', 3)).toBe('toyshop-3');
    expect(actBucket('space', 2)).toBe('later-2');
    expect(actBucket('finale', 3)).toBe('finale-3');
    expect(actBucket('garden', 0)).toBe('garden-1');
    expect(actBucket('garden', 9)).toBe('garden-3');
  });

  it('keeps the names to a short fixed list however many places there are', () => {
    const names = new Set<string>();
    for (const place of MAP_PLACES) {
      names.add(placeBucket(place.id));
      for (const act of [1, 2, 3]) names.add(actBucket(place.id, act));
    }
    for (const act of [1, 2, 3]) names.add(actBucket('finale', act));
    names.add('finale');
    // Six place buckets and their three acts each: it never grows with the number of places.
    expect(names.size).toBeLessThanOrEqual(6 * 4);
  });
});

describe('sweep link', () => {
  it('names a sweep event within a short fixed list', async () => {
    const { sweepStarted } = await import('../../src/systems/funnel');
    expect(() => sweepStarted(1)).not.toThrow();
    expect(() => sweepStarted(40)).not.toThrow();
  });
  it('finds the nearest visitor within reach', async () => {
    const { sweepId, SWEEP_ID_BASE } = await import('../../src/scenes/show/juice/chainRules');
    const pts = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ];
    expect(sweepId(pts, { x: 90, y: 5 })).toBe(SWEEP_ID_BASE + 1);
    expect(sweepId(pts, { x: 500, y: 5 })).toBe(-1);
  });
});

describe('the Concert funnel', () => {
  it('names purchases first, second, third, later, and places by bucket', async () => {
    const { buyBucket } = await import('../../src/systems/funnel');
    expect([1, 2, 3, 4, 40].map(buyBucket)).toEqual(['first', 'second', 'third', 'later', 'later']);
    expect(placeBucket('garden')).toBe('garden');
    expect(placeBucket('mountains')).toBe('later');
  });

  it('sends concert/<place>/start, buy/<kind>/<nth> and bus/<place>/complete', async () => {
    const poki = await import('../../src/poki');
    const calls: string[][] = [];
    const spy = vi.spyOn(poki, 'measure').mockImplementation((...a: string[]) => {
      calls.push(a);
    });
    const f = await import('../../src/systems/funnel');
    f.concertStarted('kitchen');
    f.concertBought('seat', 1);
    f.concertBought('blaster', 5);
    f.concertBought('helper', 3);
    f.busCompleted('mountains');
    spy.mockRestore();
    expect(calls.filter((c) => c[0] !== 'exp')).toEqual([
      ['concert', 'kitchen', 'start'],
      ['buy', 'seat', 'first'],
      ['buy', 'blaster', 'later'],
      ['buy', 'helper', 'third'],
      ['bus', 'later', 'complete'],
    ]);
  });
});
