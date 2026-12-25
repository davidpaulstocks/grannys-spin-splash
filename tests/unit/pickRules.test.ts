import { describe, expect, it } from 'vitest';

import { PICK } from '../../src/scenes/carnival/pick/pick.data';
import {
  PickPresses,
  easeOutScale,
  pickAllowed,
  pickOffer,
  pickResult,
  timeLeftShare,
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
  it('a card chosen by a tap settles it at once', () => {
    expect(pickResult(900, 'right')).toEqual({ side: 'right', how: 'tap' });
  });
  it('takes the left at 8 s with no choice, and not before', () => {
    expect(PICK.autoMs).toBe(8000);
    expect(pickResult(PICK.autoMs - 1, null)).toBeNull();
    expect(pickResult(PICK.autoMs, null)).toEqual({ side: 'left', how: 'auto' });
  });
});

describe('PickPresses: only a deliberate tap on a card chooses', () => {
  it('a burst of taps in the grace chooses nothing, on or off the cards', () => {
    const p = new PickPresses();
    for (let t = 0; t < PICK.graceMs; t += 60) {
      const id = t;
      expect(p.down(id, t, t % 120 ? 0 : 1)).toBeNull();
      expect(p.up(id, t % 120 ? 0 : 1)).toBeNull();
    }
  });
  it('a press begun in the grace and let go after it on a card chooses nothing', () => {
    const p = new PickPresses();
    p.down(1, PICK.graceMs - 1, 0);
    expect(p.up(1, 0)).toBeNull();
  });
  it('a press that began before the cards (never seen down) chooses nothing when let go on one', () => {
    expect(new PickPresses().up(7, 1)).toBeNull();
  });
  it('a press outside the cards chooses nothing', () => {
    const p = new PickPresses();
    expect(p.down(1, PICK.graceMs + 500, null)).toBeNull();
    expect(p.up(1, null)).toBeNull();
    expect(p.up(1, 0)).toBeNull();
  });
  it('a press dragged from one card to the other, or off, chooses nothing', () => {
    const p = new PickPresses();
    p.down(1, PICK.graceMs + 10, 0);
    expect(p.up(1, 1)).toBeNull();
    p.down(2, PICK.graceMs + 10, 1);
    expect(p.up(2, null)).toBeNull();
  });
  it('a tap begun after the grace on a card and let go on it chooses that card', () => {
    const p = new PickPresses();
    expect(p.down(3, PICK.graceMs, 1)).toBe(1);
    expect(p.held()).toBe(1);
    expect(p.up(3, 1)).toBe('right');
    expect(p.held()).toBeNull();
    p.down(4, PICK.graceMs + 2000, 0);
    expect(p.up(4, 0)).toBe('left');
  });
  it('the grace is long enough to see the cards (at least 600 ms)', () => {
    expect(PICK.graceMs).toBeGreaterThanOrEqual(600);
  });
});

describe('the end of a pick', () => {
  it('eases the world from slow back to full speed, never snapping', () => {
    expect(easeOutScale(0)).toBeCloseTo(PICK.slowScale);
    expect(easeOutScale(PICK.easeOutMs)).toBe(1);
    let last: number = PICK.slowScale;
    for (let t = 0; t <= PICK.easeOutMs; t += 25) {
      const v = easeOutScale(t);
      expect(v).toBeGreaterThanOrEqual(last);
      expect(v - last).toBeLessThan(0.1);
      last = v;
    }
  });
  it('the bar drains from full to empty over the wait', () => {
    expect(timeLeftShare(0)).toBe(1);
    expect(timeLeftShare(PICK.autoMs / 2)).toBeCloseTo(0.5);
    expect(timeLeftShare(PICK.autoMs + 100)).toBe(0);
  });
  it('from a tap to full speed again is about a second', () => {
    expect(PICK.swellMs + PICK.easeOutMs).toBeLessThan(1200);
  });
});
