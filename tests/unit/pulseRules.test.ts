import { describe, expect, it } from 'vitest';

import {
  GIFT_SCHEDULE,
  MILESTONES,
  MILESTONE_SOFT_WAIT_MS,
  PULSE_MODEL,
  SURPRISE_WEIGHTS,
  type Surprise,
} from '../../src/scenes/carnival/pulse/pulse.data';
import {
  GiftClock,
  MilestoneClock,
  giftAllowed,
  giftMustLeave,
  milestoneShare,
  pickSurprise,
  pipsOf,
  pulseOpen,
  surpriseAdvantage,
  trailLit,
  type PulseMoment,
} from '../../src/scenes/carnival/pulse/pulseRules';

const OPEN: PulseMoment = {
  playing: true,
  waves: true,
  opening: false,
  boss: false,
  cage: false,
  levelBadge: false,
  pick: false,
  chest: false,
  lessonPack: false,
  frenzy: false,
  held: false,
  golden: false,
  gift: false,
};

function run(clock: MilestoneClock, ms: number, m: PulseMoment, out: string[]): void {
  for (let t = 0; t < ms; t += 100) {
    const g = clock.step(100, m);
    if (g) out.push(g);
  }
}

describe('milestone clock', () => {
  it('fires each milestone once, in order, at its play time', () => {
    const c = new MilestoneClock();
    const got: string[] = [];
    run(c, 29_900, OPEN, got);
    expect(got).toEqual([]);
    run(c, 200, OPEN, got);
    expect(got).toEqual(['coins']);
    run(c, 200_000, OPEN, got);
    expect(got).toEqual(MILESTONES.map((m) => m.gift));
  });

  it('counts boss time as play but never fires during a hard block', () => {
    const c = new MilestoneClock();
    const got: string[] = [];
    const boss = { ...OPEN, waves: false, boss: true };
    run(c, 40_000, boss, got);
    expect(got).toEqual([]);
    expect(c.playMs).toBeGreaterThanOrEqual(40_000);
    for (const k of [
      'opening',
      'cage',
      'levelBadge',
      'pick',
      'chest',
      'lessonPack',
      'frenzy',
      'held',
    ] as const) {
      const c2 = new MilestoneClock();
      const g2: string[] = [];
      run(c2, 60_000, { ...OPEN, [k]: true }, g2);
      expect(g2, k).toEqual([]);
      run(c2, 100, OPEN, g2);
      expect(g2, k).toEqual(['coins']);
    }
    run(c, 100, OPEN, got);
    expect(got).toEqual(['coins']);
  });

  it('waits for a wave banner to leave the middle of the screen', () => {
    const c = new MilestoneClock();
    const got: string[] = [];
    run(c, 40_000, { ...OPEN, banner: true }, got);
    expect(got).toEqual([]);
    run(c, 100, OPEN, got);
    expect(got).toEqual(['coins']);
  });

  it('does not count time out of play', () => {
    const c = new MilestoneClock();
    const got: string[] = [];
    run(c, 60_000, { ...OPEN, playing: false }, got);
    expect(c.playMs).toBe(0);
    expect(got).toEqual([]);
  });

  it('waits for a golden creature or a present at most the soft wait', () => {
    const c = new MilestoneClock();
    const got: string[] = [];
    run(c, 30_000, OPEN, got);
    expect(got).toEqual(['coins']);
    c.setPlayMs(60_000);
    run(c, MILESTONE_SOFT_WAIT_MS - 200, { ...OPEN, golden: true }, got);
    expect(got).toEqual(['coins']);
    run(c, 400, { ...OPEN, golden: true }, got);
    expect(got).toEqual(['coins', 'surge']);
  });
});

describe('presents and golden creatures', () => {
  it('never comes while a golden creature flies, and leaves when one arrives', () => {
    expect(giftAllowed(OPEN)).toBe(true);
    expect(giftAllowed({ ...OPEN, golden: true })).toBe(false);
    expect(giftAllowed({ ...OPEN, frenzy: true })).toBe(false);
    expect(giftAllowed({ ...OPEN, gift: true })).toBe(false);
    expect(giftMustLeave({ ...OPEN, golden: true })).toBe(true);
    expect(giftMustLeave({ ...OPEN, boss: true, waves: false })).toBe(true);
    expect(giftMustLeave(OPEN)).toBe(false);
  });

  it('keeps out of the opening, boss, cage, badge, PICK, chest and lesson', () => {
    for (const k of [
      'opening',
      'boss',
      'cage',
      'levelBadge',
      'pick',
      'chest',
      'lessonPack',
      'held',
    ] as const)
      expect(pulseOpen({ ...OPEN, [k]: true }), k).toBe(false);
  });

  it('runs on a seeded clock of open play', () => {
    const a = new GiftClock(42);
    const b = new GiftClock(42);
    expect(a.step(GIFT_SCHEDULE.firstMs - 1, true)).toBe(false);
    expect(a.step(10_000, false)).toBe(false);
    expect(a.step(1, true)).toBe(true);
    a.came();
    b.step(GIFT_SCHEDULE.firstMs, true);
    b.came();
    expect(a.leftMs).toBe(b.leftMs);
    expect(a.leftMs).toBeGreaterThanOrEqual(GIFT_SCHEDULE.gapMinMs);
    expect(a.leftMs).toBeLessThanOrEqual(GIFT_SCHEDULE.gapMaxMs);
  });
});

describe('surprises', () => {
  it('never gives a heart at full hearts, nor a friend before one is freed', () => {
    for (let r = 0; r < 1; r += 0.01) {
      const k = pickSurprise(r, { friend: false, heartDown: false });
      expect(k).not.toBe('heart');
      expect(k).not.toBe('friend');
    }
  });

  it('can give every surprise when everything is possible', () => {
    const seen = new Set<Surprise>();
    for (let r = 0; r < 1; r += 0.002) seen.add(pickSurprise(r, { friend: true, heartDown: true }));
    expect([...seen].sort()).toEqual((Object.keys(SURPRISE_WEIGHTS) as Surprise[]).sort());
  });
});

describe('friend trail', () => {
  const v = { slots: [1, 3, 5], inRound: 1, flowPhase: 'run', phase: 'waves', bossBeaten: false };
  it('lights a pip per wave cleared and the last when the boss falls', () => {
    expect(pipsOf(v)).toBe(4);
    expect(trailLit(v)).toBe(0);
    expect(trailLit({ ...v, flowPhase: 'clear' })).toBe(1);
    expect(trailLit({ ...v, inRound: 3, flowPhase: 'intro' })).toBe(1);
    expect(trailLit({ ...v, inRound: 5, flowPhase: 'breather' })).toBe(3);
    expect(trailLit({ ...v, phase: 'boss' })).toBe(3);
    expect(trailLit({ ...v, phase: 'boss', bossBeaten: true })).toBe(4);
  });
});

describe('pay model', () => {
  it('pays all milestone gifts together at most 15% of a place', () => {
    expect(milestoneShare()).toBeLessThanOrEqual(PULSE_MODEL.maxMilestoneShare);
    expect(milestoneShare()).toBeGreaterThan(0.03);
  });

  it('holds every surprise to 1.2x normal chain play over its window', () => {
    for (const k of Object.keys(SURPRISE_WEIGHTS) as Surprise[])
      expect(surpriseAdvantage(k), k).toBeLessThanOrEqual(PULSE_MODEL.maxAdvantage);
  });
});
