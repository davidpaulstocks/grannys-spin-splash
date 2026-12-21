import { describe, expect, it } from 'vitest';

import {
  CLICK_HINT_MS,
  CLICK_HINT_SHOWINGS,
  HAND_LOOP_MS,
  HAND_REST_MS,
  HINT_AFTER_MS,
  NUDGE_AFTER_MS,
} from '../../src/scenes/restore/restore.data';
import type { CastMember, CastState } from '../../src/scenes/restore/restore.types';
import { CLICK_HINT_GAP_MS } from '../../src/scenes/restore/guide/guide.data';
import {
  approach,
  clickHintShowing,
  glowTarget,
  handPose,
} from '../../src/scenes/restore/guide/guideRules';
import { StillnessWatch } from '../../src/scenes/restore/guide/stillnessWatch';

function member(seat: number, x: number, y: number, state: CastState): CastMember {
  return { seat, size: 'medium', x, y, r: 50, state, soak: 0 };
}

describe('glowTarget', () => {
  const ms = [member(0, 0, 0, 'back'), member(1, 100, 0, 'faded'), member(2, 500, 0, 'faded')];
  it('is the faded musician nearest the last landing', () => {
    expect(glowTarget(ms, { x: 480, y: 10 })?.seat).toBe(2);
  });
  it('is the first to join before any landing', () => {
    expect(glowTarget(ms, null)?.seat).toBe(1);
  });
  it('counts a soaking one and skips hidden and back ones', () => {
    expect(glowTarget([member(0, 0, 0, 'hidden'), member(1, 9, 9, 'soaking')], null)?.seat).toBe(1);
    expect(glowTarget([member(0, 0, 0, 'back'), member(1, 0, 0, 'hidden')], null)).toBeNull();
  });
});

describe('handPose', () => {
  it('scrubs for a loop, rests, then repeats', () => {
    expect(handPose(HAND_LOOP_MS / 12).resting).toBe(false);
    expect(handPose(HAND_LOOP_MS + 10).resting).toBe(true);
    expect(handPose(HAND_LOOP_MS + HAND_REST_MS + HAND_LOOP_MS / 12).resting).toBe(false);
  });
  it('swings three times each way in a loop', () => {
    let crossings = 0;
    let prev = handPose(1).swing;
    for (let t = 2; t < HAND_LOOP_MS; t += 2) {
      const s = handPose(t).swing;
      if (s !== 0 && Math.sign(s) !== Math.sign(prev)) crossings++;
      prev = s;
    }
    expect(crossings).toBeGreaterThanOrEqual(5);
  });
});

describe('clickHintShowing', () => {
  it('waits for the first return and ends at the first press', () => {
    expect(clickHintShowing(5000, null, false)).toBe(false);
    expect(clickHintShowing(5000, 4000, false)).toBe(true);
    expect(clickHintShowing(5000, 4000, true)).toBe(false);
  });
  it('shows CLICK_HINT_SHOWINGS times then never again', () => {
    const cycle = CLICK_HINT_MS + CLICK_HINT_GAP_MS;
    expect(clickHintShowing(CLICK_HINT_MS + 1, 0, false)).toBe(false);
    for (let i = 0; i < CLICK_HINT_SHOWINGS; i++) {
      expect(clickHintShowing(cycle * i + 1, 0, false)).toBe(true);
    }
    expect(clickHintShowing(cycle * CLICK_HINT_SHOWINGS + 1, 0, false)).toBe(false);
  });
});

describe('StillnessWatch', () => {
  it('shows the hand after HINT_AFTER_MS and nudges once after NUDGE_AFTER_MS', () => {
    const w = new StillnessWatch(HINT_AFTER_MS, NUDGE_AFTER_MS);
    w.reset(0);
    expect(w.read(HINT_AFTER_MS - 1, 0).hand).toBe(false);
    expect(w.read(HINT_AFTER_MS, 0).hand).toBe(true);
    expect(w.read(NUDGE_AFTER_MS, 0).nudge).toBe(true);
    expect(w.read(NUDGE_AFTER_MS + 5000, 0).nudge).toBe(false);
  });
  it('drops the hand the moment soak rises and re-arms the nudge', () => {
    const w = new StillnessWatch(HINT_AFTER_MS, NUDGE_AFTER_MS);
    w.reset(0);
    w.read(NUDGE_AFTER_MS, 0);
    expect(w.read(NUDGE_AFTER_MS + 100, NUDGE_AFTER_MS + 50).hand).toBe(false);
    expect(w.read(NUDGE_AFTER_MS + 50 + NUDGE_AFTER_MS, NUDGE_AFTER_MS + 50).nudge).toBe(true);
  });
  it('counts from a reset (the opening ending)', () => {
    const w = new StillnessWatch(HINT_AFTER_MS, NUDGE_AFTER_MS);
    w.reset(10000);
    expect(w.read(10000 + HINT_AFTER_MS - 1, 0).hand).toBe(false);
  });
});

describe('approach', () => {
  it('moves at one unit per fade and stops at the target', () => {
    expect(approach(0, 1, 100, 400)).toBeCloseTo(0.25);
    expect(approach(0.9, 1, 1000, 400)).toBe(1);
    expect(approach(1, 0, 100, 400)).toBeCloseTo(0.75);
  });
});
