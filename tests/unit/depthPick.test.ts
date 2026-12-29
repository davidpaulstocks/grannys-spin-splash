import { describe, expect, it } from 'vitest';
import type { AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import {
  atLanding,
  entryStays,
  flownOver,
  glide,
  meetable,
  snapWeight,
} from '../../src/scenes/carnival/freeaim/depthPick';
import { CUEPICK } from '../../src/scenes/carnival/freeaim/freeaim.data';

const entry = (id: number, x: number, y: number, r = 50): AimEntry => ({
  id,
  t: { x, y, r, body: r, boss: false, prize: false } as AimEntry['t'],
});

describe('depth-aware cue', () => {
  const front = entry(1, 200, 600);
  const back = entry(2, 200, 200);

  it('a creature in front of the landing takes nothing', () => {
    const land = { x: 200, y: 200 };
    expect(entryStays(land, front)).toBe(false);
    expect(entryStays(land, back)).toBe(true);
    const things = [front, back].map((e) => ({ ...e.t, kind: 'target' }));
    expect(meetable(things, land).map((h) => h.y)).toEqual([200]);
    expect(flownOver(land, { ...front.t, kind: 'target' })).toBe(true);
    expect(flownOver(land, { ...back.t, kind: 'target' })).toBe(false);
  });

  it('non-creatures are never filtered', () => {
    const land = { x: 200, y: 200 };
    expect(meetable([{ x: 0, y: 600, r: 40, kind: 'cage' }], land)).toHaveLength(1);
    expect(flownOver(undefined, { x: 0, y: 0, r: 1, kind: 'target' })).toBe(false);
  });

  it('a landing on or near the body is at it; one beyond the pad is not', () => {
    expect(atLanding({ x: 200, y: 600 }, front.t)).toBe(true);
    expect(atLanding({ x: 200, y: 600 - 50 - CUEPICK.padPx }, front.t)).toBe(true);
    expect(atLanding({ x: 200, y: 600 - 51 - CUEPICK.padPx }, front.t)).toBe(false);
  });

  it('option c snaps near a creature and lets go smoothly, with no hold', () => {
    const near = glide({ x: 200, y: 600 - 50 - 20 }, [front], 'c');
    expect(near.entry?.id).toBe(1);
    expect(Math.hypot(near.at.x - 200, near.at.y - 600)).toBeLessThan(70);
    const gone = glide({ x: 200, y: 600 - 50 - CUEPICK.snap.release }, [front], 'c');
    expect(gone.entry).toBeNull();
    // the weight only falls as the landing moves away (no latch): strictly non-increasing in the gap
    let prev = 2;
    for (let g = 0; g <= 60; g += 2) {
      const w = snapWeight(g);
      expect(w).toBeLessThanOrEqual(prev);
      prev = w;
    }
    // continuous: the drawn point never jumps more than a few px for a 1 px move
    let last = glide({ x: 200, y: 600 - 50 }, [front], 'c').at;
    for (let g = 1; g <= 60; g++) {
      const at = glide({ x: 200, y: 600 - 50 - g }, [front], 'c').at;
      expect(Math.hypot(at.x - last.x, at.y - last.y)).toBeLessThan(6);
      last = at;
    }
  });

  it('the snap never takes a creature in front of a landing far behind it', () => {
    expect(glide({ x: 200, y: 200 }, [front], 'c').entry).toBeNull();
    expect(glide({ x: 200, y: 200 }, [front], 'a').at).toEqual({ x: 200, y: 200 });
  });

  it('the cue equals the landing: the drawn point is the landing when nothing is near', () => {
    expect(glide({ x: 333, y: 123 }, [front, back], 'c').at).toEqual({ x: 333, y: 123 });
  });
});
