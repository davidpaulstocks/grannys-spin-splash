import { describe, expect, it } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { FIRST_PASS_GUNS, GIGS_PER_VENUE, gigFor } from '../../src/entities/world/gigs.data';
import { starTargets } from '../../src/entities/world/starTargets';
import { WORLD_DEFS } from '../../src/entities/world/world.data';

const boostOf = (id: string): number => GUN_LADDER.find((g) => g.id === id)?.coinBoost ?? 1;
const PISTOL = boostOf('pistol');
const GARDEN = WORLD_DEFS.find((w) => w.id === 'garden') ?? WORLD_DEFS[0];

describe('the first star follows the blaster actually held', () => {
  it('never asks a player on the starter pistol for more than the pistol can earn', () => {
    for (const world of WORLD_DEFS) {
      for (let i = 0; i < GIGS_PER_VENUE; i++) {
        const gig = gigFor(world, i);
        const expected = boostOf(FIRST_PASS_GUNS[world.id]?.[i] ?? 'pistol');
        const [oneExpected] = starTargets(gig, false);
        const [oneHeld] = starTargets(gig, false, PISTOL);
        expect(oneHeld).toBeLessThanOrEqual(oneExpected);
        // The pass mark shrinks by the same share the blaster is weaker.
        expect(oneHeld / oneExpected).toBeCloseTo(Math.min(1, PISTOL / expected), 1);
      }
    }
  });

  it('leaves the second and third stars where the expected blaster puts them', () => {
    if (!GARDEN) throw new Error('no garden');
    const gig = gigFor(GARDEN, 3);
    const [, two, three] = starTargets(gig, false);
    const [, twoHeld, threeHeld] = starTargets(gig, false, PISTOL);
    expect([twoHeld, threeHeld]).toEqual([two, three]);
  });

  it('changes nothing for a player holding the expected blaster, or a better one', () => {
    if (!GARDEN) throw new Error('no garden');
    const gig = gigFor(GARDEN, 3);
    const expected = boostOf(FIRST_PASS_GUNS.garden?.[3] ?? 'pistol');
    expect(starTargets(gig, false, expected)).toEqual(starTargets(gig, false));
    expect(starTargets(gig, false, expected * 50)).toEqual(starTargets(gig, false));
  });

  it('keeps the three targets in order whatever is held', () => {
    for (const world of WORLD_DEFS) {
      const [one, two, three] = starTargets(gigFor(world, 7), true, PISTOL);
      expect(one).toBeGreaterThan(0);
      expect(one).toBeLessThan(two);
      expect(two).toBeLessThan(three);
    }
  });
});
