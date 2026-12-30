import { afterEach, describe, expect, it } from 'vitest';

import { HITFEEL, HIT_SPLAT } from '../../src/scenes/carnival/hitfeel/hitfeel.data';
import { afterBlow, asHit, forceHitfeel, inHit } from '../../src/scenes/carnival/hitfeel/hitState';
import {
  isHeld,
  knockShown,
  lightLeft,
  poseAt,
  struck,
} from '../../src/scenes/carnival/hitfeel/strikeRules';

const { kill, hit, bullseye } = HITFEEL.kinds;
const FRAME = 1000 / 60;

describe('a blow on a body', () => {
  it('holds it for 70 ms, white for the first 50, squashed along the way the bomb went', () => {
    const s = struck(kill, 0, -300, 1000, null, FRAME);
    expect(isHeld(s, 1069)).toBe(true);
    expect(isHeld(s, 1070)).toBe(false);
    const p = poseAt(s, 1020);
    expect(p?.white).toBe(true);
    expect(p?.sy).toBeCloseTo(0.6);
    expect(p?.sx).toBeGreaterThan(1.2);
    expect(poseAt(s, 1060)?.white).toBe(false);
  });

  it('squashes sideways under a sideways bomb', () => {
    const p = poseAt(struck(kill, 5, 0, 0, null, FRAME), 0);
    expect(p?.sx).toBeCloseTo(0.6);
    expect(p?.sy).toBeGreaterThan(1.2);
  });

  it('springs long when let go, then is itself', () => {
    const s = struck(kill, 0, -1, 0, null, FRAME);
    expect(poseAt(s, 70)?.sy).toBeCloseTo(HITFEEL.spring);
    expect(poseAt(s, 70 + HITFEEL.springMs)).toBeNull();
  });
});

describe('the knock-back of a body that stands again', () => {
  it('waits for the hold to end, then goes out bit by bit', () => {
    const s = struck(hit, 0, -1, 1000, null, FRAME);
    expect(s.until - 1000).toBeGreaterThan(4 * FRAME);
    const shown = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((f) => knockShown(s, 1000 + f * FRAME));
    expect(shown.slice(0, 5)).toEqual([0, 0, 0, 0, 0]);
    shown.forEach((v, i) => expect(v - (shown[i - 1] ?? 0)).toBeLessThan(0.5));
    expect(shown[9]).toBe(1);
    expect(knockShown(null, 0)).toBe(1);
  });
});

describe('the light a finished body stood in', () => {
  it('stays through the hold and goes out with the blow', () => {
    const s = struck(kill, 0, -1, 0, null, FRAME);
    expect(lightLeft(s, 0)).toBe(1);
    expect(lightLeft(s, 70)).toBe(1);
    expect(lightLeft(s, 100)).toBeGreaterThan(0.75);
    expect(lightLeft(s, 70 + HITFEEL.lightMs)).toBe(0);
    expect(lightLeft(null, 0)).toBe(0);
  });
});

describe('two blows on one body', () => {
  it('hold as long as the longer, never the sum', () => {
    const a = struck(hit, 0, -1, 0, null, FRAME);
    const b = struck(bullseye, 0, -1, 30, a, FRAME);
    expect(b.until).toBe(bullseye.holdMs);
    expect(struck(hit, 0, -1, 60, b, FRAME).until).toBe(bullseye.holdMs);
  });

  it('are no second hold within the gap of the last, though the flash still shows', () => {
    const a = struck(kill, 0, -1, 0, null, FRAME);
    const soon = struck(kill, 0, -1, 70 + 60, a, FRAME);
    expect(isHeld(soon, 130)).toBe(false);
    expect(poseAt(soon, 130)?.white).toBe(true);
    expect(isHeld(struck(kill, 0, -1, 70 + HITFEEL.gapMs, a, FRAME), 200)).toBe(true);
  });
});

describe('a phone drawing 15 frames a second', () => {
  it('is never held, and sees the white squash on the frame of contact only', () => {
    const s = struck(kill, 0, -1, 500, null, 66);
    expect(isHeld(s, 500)).toBe(false);
    expect(poseAt(s, 500)).toMatchObject({ white: true });
    expect(poseAt(s, 566)?.white).toBe(false);
  });
});

describe('impact first, reward second', () => {
  afterEach(() => forceHitfeel(null));
  const fx = () => {
    const waits: number[] = [];
    return { waits, after: (ms: number) => void waits.push(ms) };
  };

  it('inside a hit the reward waits 100 ms; anywhere else it comes at once', () => {
    forceHitfeel(true);
    const f = fx();
    let ran = 0;
    asHit(() => afterBlow(f, () => ran++));
    expect([ran, f.waits]).toEqual([0, [100]]);
    afterBlow(f, () => ran++);
    expect(ran).toBe(1);
    expect(inHit()).toBe(false);
  });

  it('switched off, nothing waits', () => {
    forceHitfeel(false);
    const f = fx();
    let ran = 0;
    asHit(() => afterBlow(f, () => ran++));
    expect([ran, f.waits]).toEqual([1, []]);
  });

  it('a kill is the biggest splat', () => expect(HIT_SPLAT.kill).toBeGreaterThan(HIT_SPLAT.hit));
});
