import { describe, expect, it } from 'vitest';

import { resolveScore } from '../../src/audio/scores';
import {
  PERFECT_WINDOW,
  SWEEP_GAIN_BASE,
  SWEEP_GAIN_MAX,
  beatOffset,
  blastFill,
  comboExpired,
  gestureOf,
  gesturesFor,
  isPerfect,
  notesInBar,
  perfectCoins,
  streamFill,
  sweepGain,
} from '../../src/scenes/show/gestures';
import { SweepTracker } from '../../src/scenes/show/SweepTracker';

describe('gestureOf', () => {
  it('holds a sustained part, whatever the instrument', () => {
    expect(gestureOf({ instrument: 'harp', sustain: true, bars: ['r'] })).toBe('hold');
  });
  it('sweeps the named struck instruments and taps the rest', () => {
    expect(gestureOf({ instrument: 'harp', bars: ['r'] })).toBe('sweep');
    expect(gestureOf({ instrument: 'bell_tree', bars: ['r'] })).toBe('sweep');
    expect(gestureOf({ instrument: 'syn_pluck', bars: ['r'] })).toBe('sweep');
    expect(gestureOf({ instrument: 'snare', bars: ['x'] })).toBe('tap');
  });
  it('sweeps a glockenspiel only when a bar runs to eight notes', () => {
    const slow = 'r . . . t . . . f . . . o . . .';
    const busy = 'r t f t r t f t . . . . . . . .';
    expect(notesInBar(slow)).toBe(4);
    expect(notesInBar(busy)).toBe(8);
    expect(gestureOf({ instrument: 'glock', bars: [slow] })).toBe('tap');
    expect(gestureOf({ instrument: 'glock', bars: [slow, busy] })).toBe('sweep');
  });
  it('gives every seat of a score a gesture', () => {
    for (const id of ['garden', 'ship', 'space']) {
      const score = resolveScore(id);
      expect(gesturesFor(score, score.lineup.length)).toHaveLength(score.lineup.length);
    }
  });
});

describe('fill rules', () => {
  it('fills a held part by the stream and a tapped one by blasts', () => {
    expect(streamFill('hold')).toBe(1);
    expect(streamFill('tap')).toBeLessThan(streamFill('hold'));
    expect(blastFill('tap', false)).toBeGreaterThan(blastFill('hold', false));
    expect(blastFill('tap', true)).toBeCloseTo(blastFill('tap', false) * 2);
  });
  it('is PERFECT within the window of a beat, either side', () => {
    expect(beatOffset(0.95)).toBeCloseTo(0.05);
    expect(isPerfect(0)).toBe(true);
    expect(isPerfect(1 - PERFECT_WINDOW + 0.001)).toBe(true);
    expect(isPerfect(PERFECT_WINDOW - 0.001)).toBe(true);
    expect(isPerfect(0.5)).toBe(false);
  });
  it('ends a combo after two beats and pays combo times a tick', () => {
    expect(comboExpired(1000, 500)).toBe(false);
    expect(comboExpired(1001, 500)).toBe(true);
    expect(perfectCoins(3, 8)).toBe(24);
  });
  it('gives a sweep 30 to 45 speed by how fast it was', () => {
    expect(sweepGain(0)).toBe(SWEEP_GAIN_BASE);
    expect(sweepGain(99999)).toBe(SWEEP_GAIN_MAX);
    expect(sweepGain(700)).toBeGreaterThan(SWEEP_GAIN_BASE);
  });
});

describe('SweepTracker', () => {
  const body = { id: 1, x: 100, y: 100, r: 40 };
  it('counts a pass through the disc, in many frames or one', () => {
    const t = new SweepTracker();
    let n = 0;
    for (let x = 40; x <= 160; x += 10) n += t.update({ x, y: 100 }, [body], 16).length;
    expect(n).toBe(1);
    const jump = new SweepTracker();
    jump.update({ x: 0, y: 100 }, [body], 16);
    expect(jump.update({ x: 200, y: 100 }, [body], 16)).toHaveLength(1);
  });
  it('ignores a graze, a return to the near side and a pointer that stays', () => {
    const graze = new SweepTracker();
    graze.update({ x: 0, y: 70 }, [body], 16);
    expect(graze.update({ x: 200, y: 70 }, [body], 16)).toHaveLength(0);
    const back = new SweepTracker();
    back.update({ x: 40, y: 100 }, [body], 16);
    back.update({ x: 100, y: 100 }, [body], 16);
    expect(back.update({ x: 50, y: 100 }, [body], 16)).toHaveLength(0);
    const still = new SweepTracker();
    for (let i = 0; i < 20; i++) {
      expect(still.update({ x: 100, y: 100 }, [body], 16)).toHaveLength(0);
    }
  });
  it('counts each pass of a to-and-fro sweep', () => {
    const t = new SweepTracker();
    let n = 0;
    for (const x of [0, 200, 0, 200]) n += t.update({ x, y: 100 }, [body], 16).length;
    expect(n).toBe(3);
  });
  it('gives a faster crossing more speed', () => {
    const slow = new SweepTracker();
    const fast = new SweepTracker();
    let s = 0;
    for (let x = 40; x <= 160; x += 2) s += slow.update({ x, y: 100 }, [body], 16)[0]?.gain ?? 0;
    fast.update({ x: 0, y: 100 }, [body], 16);
    const f = fast.update({ x: 200, y: 100 }, [body], 16)[0]?.gain ?? 0;
    expect(f).toBeGreaterThan(s);
  });
});

import {
  DRY_FROM_CHARGE,
  JOIN_GAP_MS,
  JoinWatch,
  drynessFor,
  joinTime,
} from '../../src/scenes/show/fxRules';
import {
  FULL_BAND_BONUS,
  FULL_BAND_BONUS_GAP_MS,
  STAR_FILL_PER_S,
  stepProgress,
  withFullBandBonus,
} from '../../src/scenes/show/showRules';

describe('drying and joining', () => {
  it('fades a musician toward grey below the dry-from charge', () => {
    expect(drynessFor(1)).toBe(0);
    expect(drynessFor(DRY_FROM_CHARGE)).toBe(0);
    expect(drynessFor(0)).toBe(1);
    expect(drynessFor(0.3)).toBeGreaterThan(0);
  });
  it('joins once a musician reaches full from silence, and again after it falls silent', () => {
    const watch = new JoinWatch<object>();
    const a = {};
    expect(watch.look(a, 50, false)).toBe(false);
    expect(watch.look(a, 100, true)).toBe(true);
    expect(watch.look(a, 100, true)).toBe(false);
    expect(watch.look(a, 0, false)).toBe(false);
    expect(watch.look(a, 100, true)).toBe(true);
  });
  it('staggers joins that come together', () => {
    expect(joinTime(1000, 0)).toBe(1000);
    expect(joinTime(1000, 1000)).toBe(1000 + JOIN_GAP_MS);
  });
});

describe('act progress', () => {
  it('fills at the full rate for a full band, slower for a weaker one, and drains below the minimum', () => {
    expect(stepProgress(0, 1, 1)).toBeCloseTo(STAR_FILL_PER_S);
    // Any music fills it, in proportion: one instrument of four is slow, not nothing.
    expect(stepProgress(0, 0.25, 1)).toBeGreaterThan(0);
    expect(stepProgress(0, 0.25, 1)).toBeLessThan(stepProgress(0, 0.5, 1));
    // It never drains: a silent band holds what was earned.
    expect(stepProgress(0.5, 0, 10)).toBe(0.5);
    expect(stepProgress(0, 0.05, 1)).toBe(0);
    expect(stepProgress(0.99, 1, 5)).toBe(1);
  });
  it('gives the full-band bonus at most once every few seconds', () => {
    expect(withFullBandBonus(0.2, FULL_BAND_BONUS_GAP_MS).progress).toBeCloseTo(
      0.2 + FULL_BAND_BONUS,
    );
    expect(withFullBandBonus(0.2, 100).gained).toBe(false);
    expect(withFullBandBonus(0.9, 99999).progress).toBe(1);
  });
});
