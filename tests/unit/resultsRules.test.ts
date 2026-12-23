import { describe, expect, it } from 'vitest';

import { newCarnivalState, startNextRound } from '../../src/scenes/carnival/carnivalState';
import { LOST, lostLayout, lostStep } from '../../src/scenes/carnival/resultsRules';

describe('a villain who got away: the one picture', () => {
  it('goes on by itself after its hold, and not before', () => {
    const s = { ms: 0, pressed: false };
    let over = false;
    let at = 0;
    for (let t = 0; t < 10000 && !over; t += 16) {
      over = lostStep(s, 16);
      at = t + 16;
    }
    expect(over).toBe(true);
    expect(at).toBeGreaterThanOrEqual(LOST.holdMs);
    expect(at).toBeLessThanOrEqual(LOST.holdMs + 32);
  });

  it('a press takes it sooner, but never before the picture has been seen', () => {
    const early = { ms: 0, pressed: true };
    expect(lostStep(early, 100)).toBe(false);
    // A press that came too early is forgotten: it must be made again.
    expect(early.pressed).toBe(false);
    expect(lostStep(early, LOST.minMs)).toBe(false);
    early.pressed = true;
    expect(lostStep(early, 16)).toBe(true);
  });

  it('keeps every part inside the view, upright and sideways', () => {
    // The game's own views (logical px): a phone upright, a tall phone, a tablet upright, 16:9 and a wide phone sideways.
    for (const v of [
      { w: 720, h: 1280 },
      { w: 720, h: 1560 },
      { w: 1040, h: 1280 },
      { w: 1280, h: 720 },
      { w: 1560, h: 720 },
    ]) {
      const lay = lostLayout(v, v.w / 2, v.h / 2);
      const boxes = [
        { ...lay.villain, half: lay.villain.h / 2 },
        { ...lay.cage, half: lay.cage.h / 2 },
        ...lay.locks.map((p) => ({ ...p, half: lay.lockH / 2 })),
        { ...lay.button, half: 48 },
        { ...lay.bar, half: 10 },
      ];
      for (const b of boxes) {
        expect(b.x - b.half, JSON.stringify(v)).toBeGreaterThanOrEqual(0);
        expect(b.x + b.half, JSON.stringify(v)).toBeLessThanOrEqual(v.w);
        expect(b.y - b.half, JSON.stringify(v)).toBeGreaterThanOrEqual(0);
        expect(b.y + b.half, JSON.stringify(v)).toBeLessThanOrEqual(v.h);
      }
      expect(lay.locks).toHaveLength(3);
      // The three padlocks stand apart, left to right.
      expect((lay.locks[1]?.x ?? 0) - (lay.locks[0]?.x ?? 0)).toBeGreaterThan(lay.lockH);
      // The arrow is below the picture.
      expect(lay.button.y).toBeGreaterThan(lay.cage.y);
    }
  });
});

describe('a villain who got away: the retry keeps what was won', () => {
  it('keeps the story clock (so the cage stays where it is) and the round', () => {
    const s = newCarnivalState();
    s.roundMs = 61000;
    s.round = 2;
    startNextRound(s, true);
    expect(s.roundMs).toBe(61000);
    expect(s.round).toBe(2);
  });

  it('a won round starts the next from nothing', () => {
    const s = newCarnivalState();
    s.roundMs = 61000;
    startNextRound(s);
    expect(s.roundMs).toBe(0);
    expect(s.round).toBe(1);
  });
});
