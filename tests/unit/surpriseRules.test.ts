import { describe, expect, it } from 'vitest';

import {
  CONGA,
  CUE,
  RAINBOW,
  RAINBOW_MODEL,
  SURPRISE_SCHEDULE as S,
} from '../../src/scenes/carnival/surprise/surprise.data';
import {
  SurpriseClock,
  congaAt,
  congaDance,
  congaDone,
  congaMaxPay,
  congaPath,
  cueFill,
  giantDue,
  leaderPops,
  rainbowAdvantage,
  rainbowGiants,
  surpriseAllowed,
  surpriseMustEnd,
  type SurpriseKind,
} from '../../src/scenes/carnival/surprise/surpriseRules';
import type { GoldenMoment } from '../../src/scenes/carnival/golden/goldenRules';

const open: GoldenMoment = {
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

/** Runs a clock over `ms` of open play, starting each event as it falls due; returns the starts. */
function run(clock: SurpriseClock, ms: number, eventMs = 0): { kind: SurpriseKind; at: number }[] {
  let busy = 0;
  for (let t = 0; t < ms; t += 100) {
    if (busy > 0) {
      busy -= 100;
      continue;
    }
    const due = clock.step(100, true);
    if (due) {
      clock.came(due);
      busy = eventMs;
    }
  }
  return clock.starts;
}

describe('surprise gates', () => {
  it('opens only in plain open play', () => {
    expect(surpriseAllowed(open)).toBe(true);
    for (const k of Object.keys(open) as (keyof GoldenMoment)[]) {
      if (k === 'playing') continue;
      expect(surpriseAllowed({ ...open, [k]: true })).toBe(false);
    }
    expect(surpriseAllowed({ ...open, playing: false })).toBe(false);
  });

  it('sends an event away when the boss, cage, PICK, chest, badge or a hold takes the stage', () => {
    expect(surpriseMustEnd(open)).toBe(false);
    for (const k of ['boss', 'cage', 'pick', 'chest', 'held', 'levelBadge'] as const)
      expect(surpriseMustEnd({ ...open, [k]: true })).toBe(true);
    expect(surpriseMustEnd({ ...open, playing: false })).toBe(true);
  });
});

describe('surprise schedule', () => {
  it('starts with the conga, then the rainbow, at their first times', () => {
    const starts = run(new SurpriseClock(7, true, true), S.rainbowFirstMs + 1000);
    expect(starts[0]).toEqual({ kind: 'conga', at: S.congaFirstMs });
    expect(starts[1]?.kind).toBe('rainbow');
    expect(starts[1]?.at ?? 0).toBeGreaterThanOrEqual(S.rainbowFirstMs);
  });

  it('keeps the two out of phase and each within its gap, over a long session', () => {
    for (const seed of [1, 2, 3, 99, 12345]) {
      const starts = run(new SurpriseClock(seed, true, true), 30 * 60_000, 10_000);
      expect(starts.length).toBeGreaterThan(20);
      const all = starts.map((s) => s.at);
      for (let i = 1; i < all.length; i++)
        expect((all[i] ?? 0) - (all[i - 1] ?? 0)).toBeGreaterThanOrEqual(S.apartMs);
      for (const kind of ['conga', 'rainbow'] as const) {
        const ats = starts.filter((s) => s.kind === kind).map((s) => s.at);
        const max = kind === 'conga' ? S.congaGapMaxMs : S.rainbowGapMaxMs;
        const min = kind === 'conga' ? S.congaGapMinMs : S.rainbowGapMinMs;
        for (let i = 1; i < ats.length; i++) {
          const gap = (ats[i] ?? 0) - (ats[i - 1] ?? 0);
          expect(gap).toBeGreaterThanOrEqual(min - 1);
          // A push to keep them apart may add up to `apartMs`.
          expect(gap).toBeLessThanOrEqual(max + S.apartMs + 200);
        }
      }
    }
  });

  it('stands still while play is blocked', () => {
    const c = new SurpriseClock(3, true, true);
    for (let i = 0; i < 1000; i++) expect(c.step(100, false)).toBeNull();
    expect(c.openMs).toBe(0);
  });

  it('is the same every time for one seed', () => {
    const a = run(new SurpriseClock(42, true, true), 20 * 60_000);
    const b = run(new SurpriseClock(42, true, true), 20 * 60_000);
    expect(a).toEqual(b);
  });

  it('honours the switches', () => {
    expect(
      run(new SurpriseClock(5, false, true), 10 * 60_000).every((s) => s.kind === 'rainbow'),
    ).toBe(true);
    expect(
      run(new SurpriseClock(5, true, false), 10 * 60_000).every((s) => s.kind === 'conga'),
    ).toBe(true);
    expect(new SurpriseClock(5, false, false).next()).toBeNull();
  });

  it('a delay holds the kind back', () => {
    const c = new SurpriseClock(5, true, true);
    for (let t = 0; t < S.congaFirstMs; t += 100) c.step(100, true);
    expect(c.next()?.leftMs).toBeLessThanOrEqual(0);
    c.delay('conga', 400);
    expect(c.next()?.leftMs).toBe(400);
  });
});

describe('countdown cue', () => {
  it('fills from empty to full over its time', () => {
    expect(cueFill(CUE.ms, CUE.ms)).toBe(0);
    expect(cueFill(CUE.ms / 2, CUE.ms)).toBeCloseTo(0.5);
    expect(cueFill(0, CUE.ms)).toBe(1);
    expect(cueFill(-50, CUE.ms)).toBe(1);
  });
});

describe('conga', () => {
  const path = congaPath(0, 1280, 0, 490, 8, 92, 0.2, 0.5);

  it('crosses from one side to the other with every member off screen at the end', () => {
    expect(path.dir).toBe(1);
    expect(congaAt(path, 0, 0).x).toBeLessThan(0);
    expect(congaAt(path, 7, CONGA.crossMs).x).toBeGreaterThan(1280);
    expect(congaDone(CONGA.crossMs)).toBe(true);
    const left = congaPath(0, 1280, 0, 490, 6, 92, 0.8, 0.5);
    expect(left.dir).toBe(-1);
    expect(congaAt(left, 5, CONGA.crossMs).x).toBeLessThan(0);
  });

  it('snakes: the line follows one wave and stays in the play area', () => {
    for (let ms = 0; ms < CONGA.crossMs; ms += 250)
      for (let i = 0; i < 8; i++) {
        const p = congaAt(path, i, ms);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(490);
      }
    // A member is where the one in front was a gap earlier.
    const gapMs = (path.spacing / path.length) * CONGA.crossMs;
    const a = congaAt(path, 3, 6000);
    const b = congaAt(path, 2, 6000 - gapMs);
    expect(a.x).toBeCloseTo(b.x, 3);
    expect(a.y).toBeCloseTo(b.y, 3);
  });

  it('dances on the beat with a bigger kick every fourth', () => {
    expect(congaDance(0, 0).hop).toBeCloseTo(0);
    expect(congaDance(0, 0.5).hop).toBeCloseTo(CONGA.hopPx);
    expect(congaDance(0, 3.5).hop).toBeGreaterThan(CONGA.hopPx);
    expect(Math.sign(congaDance(0, 0.5).sway)).toBe(-Math.sign(congaDance(1, 0.5).sway));
  });

  it('the leader pops at most eight and pays at most one and a half pops each', () => {
    expect(leaderPops(10)).toBe(CONGA.maxChainPops);
    expect(leaderPops(3)).toBe(3);
    for (let n = CONGA.sizeMin; n <= CONGA.sizeMax; n++)
      expect(congaMaxPay(n)).toBeLessThanOrEqual(n * CONGA.leaderPayScale);
  });
});

describe('rainbow rain', () => {
  it('sends a capped number of giants, one at a time', () => {
    const n = rainbowGiants();
    expect(n).toBeGreaterThan(2);
    expect(n).toBeLessThanOrEqual(RAINBOW.max);
    let sent = 0;
    for (let ms = 0; ms <= RAINBOW.ms; ms += 50) if (giantDue(ms, sent)) sent++;
    expect(sent).toBe(n);
  });

  it('pays no more than the cap over normal chain play, for a new player and a good one', () => {
    for (const chain of [0, 5, 10])
      expect(rainbowAdvantage(chain)).toBeLessThanOrEqual(RAINBOW_MODEL.maxAdvantage);
    // And it is still a treat for a new player.
    expect(rainbowAdvantage(0)).toBeGreaterThan(1);
  });
});
