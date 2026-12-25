import { describe, expect, it } from 'vitest';

import {
  FRENZY,
  FRENZY_MODEL,
  GOLDEN_LOOK,
  GOLDEN_SCHEDULE,
} from '../../src/scenes/carnival/golden/golden.data';
import {
  GoldenClock,
  frenzyAdvantage,
  frenzyMustEnd,
  frenzyPopScale,
  goldenAllowed,
  seedOf,
  seeded,
  swoopAt,
  swoopPath,
  swoopT,
  type GoldenMoment,
} from '../../src/scenes/carnival/golden/goldenRules';

const OPEN: GoldenMoment = {
  playing: true,
  opening: false,
  boss: false,
  cage: false,
  levelBadge: false,
  pick: false,
  chest: false,
  lessonPack: false,
  held: false,
  busy: false,
};

/** Runs a clock in 100 ms frames for `ms`, `open` deciding each frame; returns the times one came. */
function run(clock: GoldenClock, ms: number, open: (t: number) => boolean = () => true): number[] {
  const out: number[] = [];
  for (let t = 0; t < ms; t += 100) {
    if (clock.step(100, open(t))) {
      out.push(t);
      clock.came();
    }
  }
  return out;
}

describe('golden creature schedule', () => {
  it('is the same for the same seed and differs between places', () => {
    const a = run(new GoldenClock(seedOf('garden')), 300_000);
    const b = run(new GoldenClock(seedOf('garden')), 300_000);
    const c = run(new GoldenClock(seedOf('kitchen')), 300_000);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it('waits for the first, then comes every 25 to 35 s of open play', () => {
    const times = run(new GoldenClock(seedOf('garden')), 600_000);
    expect(times[0]).toBeGreaterThanOrEqual(GOLDEN_SCHEDULE.firstMs - 100);
    for (let i = 1; i < times.length; i++) {
      const gap = (times[i] ?? 0) - (times[i - 1] ?? 0);
      expect(gap).toBeGreaterThanOrEqual(GOLDEN_SCHEDULE.gapMinMs - 100);
      expect(gap).toBeLessThanOrEqual(GOLDEN_SCHEDULE.gapMaxMs + 100);
    }
    expect(times.length).toBeGreaterThan(15);
  });

  it('stands still while a moment blocks it', () => {
    const blockedHalf = run(new GoldenClock(1), 120_000, (t) => t % 2000 < 1000);
    const open = run(new GoldenClock(1), 60_000);
    // Half the time open: the first comes no earlier than the open clock's first, counted in open time.
    expect((blockedHalf[0] ?? 0) / 2).toBeGreaterThanOrEqual((open[0] ?? 0) - 1000);
    expect(run(new GoldenClock(1), 600_000, () => false)).toEqual([]);
  });

  it('holds back after a frenzy', () => {
    const c = new GoldenClock(3);
    run(c, GOLDEN_SCHEDULE.firstMs + 100);
    c.step(GOLDEN_SCHEDULE.gapMaxMs, true);
    c.frenzyOver();
    expect(c.leftMs).toBeGreaterThanOrEqual(GOLDEN_SCHEDULE.afterFrenzyMs);
  });

  it('seeded numbers are between 0 and 1', () => {
    const r = seeded(42);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('never-during gates', () => {
  it('allows only open play with nothing else on the stage', () => {
    expect(goldenAllowed(OPEN)).toBe(true);
    const keys: (keyof GoldenMoment)[] = [
      'opening',
      'boss',
      'cage',
      'levelBadge',
      'pick',
      'chest',
      'lessonPack',
      'held',
      'busy',
    ];
    for (const k of keys) expect(goldenAllowed({ ...OPEN, [k]: true })).toBe(false);
    expect(goldenAllowed({ ...OPEN, playing: false })).toBe(false);
  });

  it('ends a frenzy when the boss, the cage, a pick or the chest takes the stage', () => {
    expect(frenzyMustEnd(OPEN)).toBe(false);
    for (const k of ['boss', 'cage', 'pick', 'chest', 'held'] as const)
      expect(frenzyMustEnd({ ...OPEN, [k]: true })).toBe(true);
    // A level-up badge does not cut a frenzy short.
    expect(frenzyMustEnd({ ...OPEN, levelBadge: true })).toBe(false);
  });
});

describe('the swoop', () => {
  it('enters off one side, leaves off the other, and stays in the play area between', () => {
    for (let s = 0; s < 200; s++) {
      const r = seeded(s);
      const p = swoopPath(0, 414, 0, 538, r(), r(), r());
      expect(Math.sign(p.b.x - p.a.x)).toBe(p.dir);
      expect(Math.min(p.a.x, p.b.x)).toBeLessThan(0);
      expect(Math.max(p.a.x, p.b.x)).toBeGreaterThan(414);
      for (let t = 0; t <= 1; t += 0.05) {
        const q = swoopAt(p, t);
        expect(q.y).toBeGreaterThan(0);
        expect(q.y).toBeLessThan(538 + GOLDEN_LOOK.bobPx + 1);
      }
    }
  });

  it('crosses in about four seconds, steadily forward', () => {
    expect(swoopT(0)).toBe(0);
    expect(swoopT(GOLDEN_LOOK.crossMs)).toBeCloseTo(1, 5);
    let last = -1;
    for (let ms = 0; ms <= GOLDEN_LOOK.crossMs; ms += 50) {
      const t = swoopT(ms);
      expect(t).toBeGreaterThan(last);
      last = t;
    }
  });
});

describe('GOLDEN FRENZY pay', () => {
  it('pays at most 1.3x normal chain play, even mashing as fast as the reload allows', () => {
    expect(frenzyAdvantage()).toBeLessThanOrEqual(FRENZY_MODEL.maxAdvantage);
    // Even twice the reload's pace stays near the line: past the paid pops a blast adds nearly nothing.
    expect(frenzyAdvantage(FRENZY_MODEL.throwsPerS * 2)).toBeLessThanOrEqual(
      FRENZY_MODEL.maxAdvantage + 0.05,
    );
  });

  it('is not stingy: an ordinary player is paid about what normal play pays', () => {
    expect(frenzyAdvantage(1.5)).toBeGreaterThan(0.75);
  });

  it('caps the paid pops: past the cap a pop pays only the tail', () => {
    expect(frenzyPopScale(0)).toBe(FRENZY.popPayScale);
    expect(frenzyPopScale(FRENZY.paidPops - 1)).toBe(FRENZY.popPayScale);
    expect(frenzyPopScale(FRENZY.paidPops)).toBe(FRENZY.tailPayScale);
    expect(FRENZY.tailPayScale).toBeLessThan(FRENZY.popPayScale / 5);
  });
});
