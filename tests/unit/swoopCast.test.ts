import { describe, expect, it } from 'vitest';

import { BANDLEADERS } from '../../src/entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { MOTIONS, SWOOP_CAST_COUNT } from '../../src/scenes/carnival/rails/swoop.data';
import { swoopCast } from '../../src/scenes/carnival/rails/swoopCast';
import { pickMotion } from '../../src/scenes/carnival/rails/swoopRules';

describe('swoop cast', () => {
  it("is distinct characters, never the place's own bandleader, in every place", () => {
    MAP_PLACES.forEach((p, i) => {
      // A gang place (the Garden) throws no friend: its swoopers are none (cast2).
      if (p.id === 'garden') return expect(swoopCast(p.id, i)).toEqual([]);
      const cast = swoopCast(p.id, i);
      expect(cast).toHaveLength(SWOOP_CAST_COUNT);
      const ids = cast.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).not.toContain(p.id);
      for (const id of ids) expect(BANDLEADERS.some((b) => b.worldId === id)).toBe(true);
    });
  });

  it('keeps to the singers it is given', () => {
    const some = ['castle', 'disco', 'workshop'];
    const ids = swoopCast('workshop', 0, SWOOP_CAST_COUNT, some).map((c) => c.id);
    expect(ids.sort()).toEqual(['castle', 'disco']);
  });

  it('picks only known motions', () => {
    let n = 0;
    const rng = (): number => (n += 0.137) % 1;
    for (let i = 0; i < 50; i++) expect(MOTIONS).toContain(pickMotion(rng));
  });
});
