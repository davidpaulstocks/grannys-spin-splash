import { describe, expect, it } from 'vitest';

import { CARNIVAL_LADDER } from '../../src/scenes/carnival/launchers/catalogRules';
import {
  bestOwnedRung,
  commitPurchase,
  shopNextLauncher,
  shopNextLaunchers,
} from '../../src/scenes/carnival/shop/shopNext';

const L = ['a', 'b', 'c', 'd', 'e'];

describe('the shop sells only above the best launcher owned', () => {
  it('is the next rung for a save with no gaps, and nothing once the top is owned', () => {
    expect(shopNextLauncher([], L)).toBe('a');
    expect(shopNextLauncher(['a', 'b'], L)).toBe('c');
    expect(shopNextLauncher(L, L)).toBeNull();
  });

  it('skips a gap below the best owned (the bug: a lower rung was sold and never put in her hands)', () => {
    expect(bestOwnedRung(['a', 'd'], L)).toBe(3);
    expect(shopNextLauncher(['a', 'd'], L)).toBe('e');
    expect(shopNextLaunchers(['a', 'd'], L, 3)).toEqual(['e']);
    expect(shopNextLauncher(['a', 'e'], L)).toBeNull();
  });

  it('ignores retired ids that are not on the ladder', () => {
    expect(shopNextLauncher(['zz', 'a'], L)).toBe('b');
    expect(bestOwnedRung(['zz'], L)).toBe(-1);
  });

  it('an old save holding the dragon is offered a launcher above it, not the rocking chair', () => {
    // A Show-era save: the first launchers of the old blaster ladder, the dragon among them.
    const owned = [
      'shark_soaker',
      'bubble_blitz',
      'squirter',
      'slime_slinger',
      'splashjr',
      'hydro_blaster',
      'dragon_drencher',
    ];
    const dragon = CARNIVAL_LADDER.indexOf('dragon_drencher');
    expect(CARNIVAL_LADDER.indexOf('rocking_chair_flinger')).toBeLessThan(dragon);
    const next = shopNextLauncher(owned, CARNIVAL_LADDER) as string;
    expect(CARNIVAL_LADDER.indexOf(next)).toBe(dragon + 1);
  });
});

describe('a purchase is one write', () => {
  const save = { unlockedGuns: ['a', 'b'], selectedGunId: 'a', other: 7 };

  it('takes the gold, owns the launcher and puts it in her hands together', () => {
    const done = commitPurchase(save, 'c', 300, 1000);
    expect(done?.gold).toBe(700);
    expect(done?.save).toEqual({
      unlockedGuns: ['a', 'b', 'c'],
      selectedGunId: 'c',
      other: 7,
      carnivalGold: 700,
    });
  });

  it('never charges for a launcher owned already', () => {
    expect(commitPurchase(save, 'b', 300, 1000)).toBeNull();
  });

  it('never charges when the gold does not cover the price', () => {
    expect(commitPurchase(save, 'c', 300, 299)).toBeNull();
  });
});
