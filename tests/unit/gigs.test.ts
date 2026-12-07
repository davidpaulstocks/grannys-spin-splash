import { describe, expect, it } from 'vitest';

import { resolveScore } from '../../src/audio/scores';
import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { castFor } from '../../src/entities/visitor/visitorSchedule';
import {
  FIRST_PASS_GUNS,
  gigFor,
  GIGS_PER_VENUE,
  newMusicianCount,
} from '../../src/entities/world/gigs.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { layoutBand } from '../../src/utils/grid';

describe.each(WORLD_DEFS.map((world) => [world.id, world] as const))(
  'gig ladder: %s',
  (id, world) => {
    const gigs = Array.from({ length: GIGS_PER_VENUE }, (_, i) => gigFor(world, i));

    it('grows the band at every gig and ends on the whole wall', () => {
      for (let i = 1; i < gigs.length; i++) {
        expect(gigs[i]?.band).toBeGreaterThan(gigs[i - 1]?.band ?? 0);
        expect(newMusicianCount(world, i)).toBeGreaterThan(0);
      }
      const wall = world.grid.cols * world.grid.rows + (world.featureSpinner ? 1 : 0);
      expect(gigs[GIGS_PER_VENUE - 1]?.band).toBe(wall);
    });

    it('keeps every gig winding down: slower for big bands, never stopped, never faster than designed', () => {
      for (const gig of gigs) {
        expect(gig.decayScale).toBeGreaterThan(0.05);
        expect(gig.decayScale).toBeLessThanOrEqual(2.5);
        expect(gig.holdMs).toBeGreaterThan(0);
      }
      // A bigger band is never given a faster wind-down than a smaller one.
      // (The game's opening gig is deliberately gentler than the ladder, so it is left out.)
      for (let i = world.id === 'garden' ? 2 : 1; i < gigs.length; i++) {
        expect(gigs[i]?.decayScale).toBeLessThanOrEqual(gigs[i - 1]?.decayScale ?? Infinity);
      }
    });

    it('has a musician in the score for every spinner, each seated once', () => {
      const score = resolveScore(id);
      expect(new Set(score.lineup).size).toBe(score.lineup.length);
      expect([...score.lineup].sort()).toEqual(score.seats.map((seat) => seat.id).sort());
      expect(score.lineup.length).toBeGreaterThanOrEqual(gigs[GIGS_PER_VENUE - 1]?.band ?? 0);
    });

    it('clamps out-of-range gig numbers to the ladder', () => {
      expect(gigFor(world, -3).index).toBe(0);
      expect(gigFor(world, 99).index).toBe(GIGS_PER_VENUE - 1);
    });
  },
);

describe('band layout', () => {
  it.each([3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20])(
    'places %i spinners inside the wall, none overlapping',
    (count) => {
      const { positions, cols, rows } = layoutBand(count, 100, 100, 1000, 360);
      expect(positions).toHaveLength(count);
      expect(cols * rows).toBeGreaterThanOrEqual(count);
      for (const p of positions) {
        expect(p.x).toBeGreaterThan(100);
        expect(p.x).toBeLessThan(1100);
        expect(p.y).toBeGreaterThan(100);
        expect(p.y).toBeLessThan(460);
      }
      const keys = new Set(positions.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`));
      expect(keys.size).toBe(count);
    },
  );

  it('centres a short row', () => {
    const { positions } = layoutBand(3, 0, 0, 900, 300);
    expect(positions.map((p) => p.x)).toEqual([150, 450, 750]);
  });
});

describe('the worlds after the Castle', () => {
  const later = WORLD_DEFS.slice(8);

  it.each(later.map((world) => [world.id, world] as const))(
    '%s opens 20 stars after the world before it and grows from five musicians to eighteen',
    (_id, world) => {
      const before = WORLD_DEFS[WORLD_DEFS.indexOf(world) - 1];
      expect(world.starsToOpen).toBe((before?.starsToOpen ?? 0) + 20);
      expect(gigFor(world, 0).band).toBe(5);
      expect(gigFor(world, GIGS_PER_VENUE - 1).band).toBe(18);
      expect(resolveScore(world.id).id).toBe(world.id);
      expect(castFor(world.id)).toHaveLength(7);
      expect(FIRST_PASS_GUNS[world.id]).toHaveLength(GIGS_PER_VENUE);
      for (const gun of FIRST_PASS_GUNS[world.id] ?? []) {
        expect(GUN_LADDER.some((entry) => entry.id === gun)).toBe(true);
      }
    },
  );

  it('always opens a world before every star of the worlds before it is won', () => {
    for (const world of later) {
      const before = WORLD_DEFS.indexOf(world);
      expect(world.starsToOpen).toBeLessThan(before * GIGS_PER_VENUE * 3);
    }
  });
});

describe('the Castle', () => {
  const castle = WORLD_DEFS.find((w) => w.id === 'castle');

  it('is the eighth world, opens at 150 stars and grows from five musicians to eighteen', () => {
    expect(WORLD_DEFS.indexOf(castle as (typeof WORLD_DEFS)[number])).toBe(7);
    expect(castle?.starsToOpen).toBe(150);
    if (!castle) throw new Error('no castle');
    expect(gigFor(castle, 0).band).toBe(5);
    expect(gigFor(castle, GIGS_PER_VENUE - 1).band).toBe(18);
  });

  it('opens after the Jungle and before every star is won', () => {
    const before = WORLD_DEFS.slice(0, 7);
    expect(castle?.starsToOpen ?? 0).toBeGreaterThan(Math.max(...before.map((w) => w.starsToOpen)));
    expect(castle?.starsToOpen ?? 0).toBeLessThan(before.length * GIGS_PER_VENUE * 3);
  });
});

describe('the Jungle', () => {
  const jungle = WORLD_DEFS.find((w) => w.id === 'jungle');

  it('is the seventh world, opens at 130 stars and grows from five musicians to eighteen', () => {
    expect(WORLD_DEFS.indexOf(jungle as (typeof WORLD_DEFS)[number])).toBe(6);
    expect(jungle?.starsToOpen).toBe(130);
    if (!jungle) throw new Error('no jungle');
    expect(gigFor(jungle, 0).band).toBe(5);
    expect(gigFor(jungle, GIGS_PER_VENUE - 1).band).toBe(18);
  });

  it('opens after the Pirate Ship and before every star is won', () => {
    const before = WORLD_DEFS.slice(0, 6);
    expect(jungle?.starsToOpen ?? 0).toBeGreaterThan(Math.max(...before.map((w) => w.starsToOpen)));
    expect(jungle?.starsToOpen ?? 0).toBeLessThan(before.length * GIGS_PER_VENUE * 3);
  });
});

describe('the Pirate Ship', () => {
  const ship = WORLD_DEFS.find((w) => w.id === 'ship');

  it('opens at 110 stars and grows from five musicians to eighteen', () => {
    expect(ship?.starsToOpen).toBe(110);
    if (!ship) throw new Error('no ship');
    expect(gigFor(ship, 0).band).toBe(5);
    expect(gigFor(ship, GIGS_PER_VENUE - 1).band).toBe(18);
  });

  it('rolls the deck from the fourth gig and never before', () => {
    if (!ship) throw new Error('no ship');
    const rolling = Array.from({ length: GIGS_PER_VENUE }, (_, i) => gigFor(ship, i).roll);
    expect(rolling).toEqual([false, false, false, true, true, true, true, true]);
  });

  it('is the only venue where the deck rolls', () => {
    for (const world of WORLD_DEFS.filter((w) => w.id !== 'ship')) {
      expect(gigFor(world, GIGS_PER_VENUE - 1).roll).toBe(false);
    }
  });
});
