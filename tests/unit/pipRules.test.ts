import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { forceOnebar } from '../../src/scenes/carnival/goalbar/onebarActive';

import {
  cageGroupRect,
  collectionLayout,
  collectionRect,
  heartsRect,
  launcherRect,
  pauseRect,
  type HudRect,
} from '../../src/scenes/carnival/hud/hudLayout';
import {
  FACE,
  HAND,
  NEW_MS,
  PICTURE_SHARE,
  RING,
} from '../../src/scenes/carnival/lineup/pip/pip.data';
import {
  HAND_CYCLE_MS,
  badgeScale,
  handAt,
  handDue,
  newGlowOn,
  pictureScale,
  ringLit,
} from '../../src/scenes/carnival/lineup/pip/pipRules';
import { viewSizeFor } from '../../src/utils/view';

const SCREENS = [
  [414, 896],
  [390, 844],
  [360, 640],
  [1280, 720],
  [820, 1180],
] as const;

function viewOf(w: number, h: number) {
  const s = viewSizeFor(w, h, true);
  return {
    left: (1280 - s.width) / 2,
    right: (1280 + s.width) / 2,
    top: (720 - s.height) / 2,
    portrait: s.portrait,
  };
}

const apart = (a: HudRect, b: HudRect, air: number): boolean =>
  a.x >= b.x + b.w + air ||
  b.x >= a.x + a.w + air ||
  a.y >= b.y + b.h + air ||
  b.y >= a.y + a.h + air;

// These pin the second bar's layout (the gold bar under the hearts): the one bar is off for them.
beforeAll(() => forceOnebar(false));
afterAll(() => forceOnebar(null));

describe('the Line-Up badge in the HUD', () => {
  for (const [w, h] of SCREENS) {
    it(`${w}x${h}: a finger-sized zone beside the pause button, clear of the hearts, the launcher and the cage`, () => {
      const v = viewOf(w, h);
      const c = collectionLayout(v);
      const r = collectionRect(v);
      const p = pauseRect(v);
      expect(c.zone).toBeGreaterThanOrEqual(96);
      expect(c.face).toBeLessThanOrEqual(c.zone);
      // Top-aligned with the pause button and to its right, in the left half of the view.
      expect(r.y).toBeCloseTo(p.y);
      expect(r.x).toBeGreaterThan(p.x + p.w);
      expect(c.x).toBeLessThan((v.left + v.right) / 2);
      for (const other of [heartsRect(v, 4), launcherRect(v), cageGroupRect(v), p])
        expect(apart(r, other, 8)).toBe(true);
    });
  }
});

describe('the badge rules', () => {
  it('lights ring segments in step with the hold, never past the ring', () => {
    expect(ringLit(0)).toBe(0);
    expect(ringLit(0.5)).toBe(RING.segments / 2);
    expect(ringLit(1)).toBe(RING.segments);
    expect(ringLit(2)).toBe(RING.segments);
    expect(ringLit(-1)).toBe(0);
  });

  it('fits a tall card by its longer side and a side picture by its width, inside the face', () => {
    const box = FACE * PICTURE_SHARE;
    expect(pictureScale(400, 475, true) * 475).toBeCloseTo(box);
    expect(pictureScale(300, 120, false) * 300).toBeCloseTo(box);
    expect(badgeScale(FACE)).toBe(1);
    expect(badgeScale(70)).toBeCloseTo(70 / FACE);
  });

  it('keeps the new-launcher sparkle on for a while, and never when there is none', () => {
    expect(newGlowOn(-1, 5000)).toBe(false);
    expect(newGlowOn(1000, 1000 + NEW_MS - 1)).toBe(true);
    expect(newGlowOn(1000, 1000 + NEW_MS)).toBe(false);
  });

  it('teaches the hold once, to a player with two launchers, after a calm moment', () => {
    expect(handDue([], 2, HAND.calmMs)).toBe(true);
    expect(handDue([], 1, HAND.calmMs)).toBe(false);
    expect(handDue([], 2, HAND.calmMs - 1)).toBe(false);
    expect(handDue([HAND.teachKey], 5, 99999)).toBe(false);
  });

  it('has the hand reach in, press while the ring fills, lift, twice, then leave', () => {
    expect(handAt(0).offset).toBeCloseTo(HAND.reachPx);
    expect(handAt(0).alpha).toBe(0);
    const pressing = handAt(HAND.reachMs + HAND.holdMs / 2);
    expect(pressing.offset).toBe(0);
    expect(pressing.fill).toBeCloseTo(0.5);
    expect(handAt(HAND.reachMs + HAND.holdMs - 1).fill).toBeGreaterThan(0.99);
    // Between cycles it rests, still seen; the second cycle fills again.
    expect(handAt(HAND_CYCLE_MS - 1).alpha).toBe(1);
    expect(handAt(HAND_CYCLE_MS + HAND.reachMs + HAND.holdMs / 2).fill).toBeCloseTo(0.5);
    expect(handAt(HAND_CYCLE_MS * HAND.cycles).done).toBe(true);
  });
});
