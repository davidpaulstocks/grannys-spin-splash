import { describe, expect, it } from 'vitest';

import { PICK } from '../../src/scenes/carnival/pick/pick.data';
import {
  cardBox,
  pickAllowed,
  pickOffer,
  pickResult,
  sideOf,
  type PickContext,
} from '../../src/scenes/carnival/pick/pickRules';
import { shopNextLaunchers } from '../../src/scenes/carnival/shop/shopNext';

const LADDER = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const OPEN: PickContext = {
  handoversBefore: 1,
  boss: false,
  bossUp: false,
  cardUp: false,
  coldOpen: false,
  finale: false,
  winMoment: false,
};

describe('pickOffer', () => {
  it('offers the next two above the best owned', () => {
    expect(pickOffer(['a'], LADDER)).toEqual(['b', 'c']);
  });
  it('is null with fewer than two left', () => {
    expect(pickOffer(['a', 'b', 'c', 'd', 'e', 'f'], LADDER)).toBeNull();
  });
  it('over ten picks taking the left each time walks the ladder; the right is the next left card', () => {
    const owned = ['a'];
    const long = Array.from({ length: 14 }, (_, i) => `l${i}`);
    owned[0] = 'l0';
    for (let i = 0; i < 10; i++) {
      const offer = pickOffer(owned, long);
      expect(offer).not.toBeNull();
      const [left, right] = offer as [string, string];
      owned.push(left);
      expect(shopNextLaunchers(owned, long, 1)[0]).toBe(right);
    }
  });
  it('taking the right passes the left by (never a downgrade)', () => {
    const owned = ['a', 'c'];
    expect(pickOffer(owned, LADDER)).toEqual(['d', 'e']);
  });
});

describe('pickAllowed', () => {
  it('is never the first hand-over', () => {
    expect(pickAllowed({ ...OPEN, handoversBefore: 0 })).toBe(false);
    expect(pickAllowed(OPEN)).toBe(true);
  });
  it('is never in a boss, card, cold open, win moment or the finale', () => {
    for (const k of ['boss', 'bossUp', 'cardUp', 'coldOpen', 'finale', 'winMoment'] as const)
      expect(pickAllowed({ ...OPEN, [k]: true })).toBe(false);
  });
});

describe('pickResult', () => {
  it('ignores a press in the first 250 ms', () => {
    expect(pickResult(PICK.ignoreMs - 1, 'right')).toBeNull();
    expect(pickResult(PICK.ignoreMs, 'right')).toEqual({ side: 'right', how: 'tap' });
  });
  it('takes the left at 3.5 s with no press', () => {
    expect(pickResult(PICK.autoMs - 1, null)).toBeNull();
    expect(pickResult(PICK.autoMs, null)).toEqual({ side: 'left', how: 'auto' });
  });
  it('picks the half by x', () => {
    expect(sideOf(10, 100)).toBe('left');
    expect(sideOf(150, 100)).toBe('right');
  });
});

describe('cardBox', () => {
  it('is at least 200 upright and 180 sideways on the usual views', () => {
    expect(cardBox(true, 360)).toBeGreaterThanOrEqual(200);
    expect(cardBox(false, 640)).toBeGreaterThanOrEqual(180);
  });
});
