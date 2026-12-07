import { describe, expect, it } from 'vitest';

import { gigFor } from '../../src/entities/world/gigs.data';
import { starTargets } from '../../src/entities/world/starTargets';
import { WORLD_DEFS } from '../../src/entities/world/world.data';

const GARDEN = WORLD_DEFS.find((w) => w.id === 'garden');
if (!GARDEN) throw new Error('no garden');

describe("the Garden's first gigs, set from Poki's first playtest recordings", () => {
  it('lets the weakest recorded first-timer (about 125 coins) pass the first gig, upright or sideways', () => {
    expect(starTargets(gigFor(GARDEN, 0), false)[0]).toBeLessThanOrEqual(100);
    expect(starTargets(gigFor(GARDEN, 0), true)[0]).toBeLessThanOrEqual(100);
  });

  it('puts a second star within reach of a typical one (about 650) and a third of a good one (about 1,500)', () => {
    const [, two, three] = starTargets(gigFor(GARDEN, 0), false);
    expect(two).toBeLessThanOrEqual(650);
    expect(three).toBeLessThanOrEqual(1500);
  });

  it('eases back to the full targets by the fifth gig', () => {
    const firsts = [0, 1, 2, 3, 4].map((i) => starTargets(gigFor(GARDEN, i), false)[2]);
    for (let i = 1; i < firsts.length; i++) {
      expect(firsts[i], `gig ${i + 1}`).toBeGreaterThan(firsts[i - 1] ?? 0);
    }
  });
});
