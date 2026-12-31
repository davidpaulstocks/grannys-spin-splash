import { describe, expect, it } from 'vitest';

import { OPEN, openHz } from '../../src/audio/orchestra/duress';
import { StepClock } from '../../src/audio/orchestra/StepClock';
import { resolveScore } from '../../src/audio/scores';
import { CarnivalMusic } from '../../src/scenes/carnival/music/CarnivalMusic';
import {
  barMs,
  chargeCode,
  holdFor,
  liftedSeats,
  ornamentLift,
  ornamentedSeats,
  pickAway,
  seatCharges,
  type ExpressionInput,
} from '../../src/scenes/carnival/music/expressionRules';
import { EXPRESSION, HURT, JOINED_CHARGE } from '../../src/scenes/carnival/music/music.data';
import { LiveBand } from '../../src/scenes/carnival/music/LiveBand';
import { seatPlan } from '../../src/scenes/carnival/music/musicRules';
import type { MusicWatch } from '../../src/scenes/carnival/music/musicWatch';
import type { OrchestraPort } from '../../src/scenes/carnival/music/orchestraPort';

const NONE = new Set<number>();
const base = (over: Partial<ExpressionInput> = {}): ExpressionInput => ({
  mode: 'play',
  playing: [true, true, true, true, true, true],
  joinOrder: [0, 1, 2, 3, 4, 5],
  lifted: NONE,
  away: NONE,
  idleMs: 0,
  hushed: false,
  knockedOut: false,
  ...over,
});

describe('ornaments', () => {
  it('a streak of four lifts one musician to its ornament, of eight two; never on a handheld', () => {
    expect([0, 3, 4, 7, 8, 20].map((n) => ornamentLift(n, false))).toEqual([0, 0, 1, 1, 2, 2]);
    expect(ornamentLift(20, true)).toBe(0);
  });
  it('lifts the newest joined musicians that have an ornament and are playing', () => {
    const ornamented = [true, false, true, true, false, true];
    const playing = [true, true, true, true, true, false];
    expect([...liftedSeats(2, [0, 1, 2, 3, 4, 5], ornamented, playing)]).toEqual([3, 2]);
    expect(liftedSeats(0, [0, 1], ornamented, playing).size).toBe(0);
  });
  it('knows which seats of a real score have an ornament written', () => {
    const garden = ornamentedSeats(resolveScore('garden'), 12);
    expect(garden).toHaveLength(12);
    expect(garden.some(Boolean)).toBe(true);
    expect(garden.every(Boolean)).toBe(false);
    expect(barMs(resolveScore('garden'))).toBeCloseTo(2500, 5);
  });
});

describe('how each musician plays', () => {
  it('joined musicians play their full part; a lifted one its ornament', () => {
    expect(seatCharges(base())).toEqual(Array.from({ length: 6 }, () => JOINED_CHARGE));
    expect(seatCharges(base({ lifted: new Set([5]) }))[5]).toBe(EXPRESSION.ornamentCharge);
  });
  it('an idle player hears the band soften past the first four, never lose a musician', () => {
    const idle = seatCharges(base({ idleMs: EXPRESSION.idleMs }));
    expect(idle.slice(0, 4)).toEqual([JOINED_CHARGE, JOINED_CHARGE, JOINED_CHARGE, JOINED_CHARGE]);
    expect(idle.slice(4)).toEqual([EXPRESSION.lightCharge, EXPRESSION.lightCharge]);
    expect(idle.every((c) => c > 0)).toBe(true);
    // Idle softening is for the waves only: a boss fight is never softened.
    expect(seatCharges(base({ idleMs: 99999, mode: 'boss' }))).toEqual(seatCharges(base()));
  });
  it('the hush plays everyone light, a knock-out leaves the bed alone, the burst plays all at full', () => {
    expect(new Set(seatCharges(base({ hushed: true })))).toEqual(new Set([EXPRESSION.lightCharge]));
    expect(seatCharges(base({ knockedOut: true })).every((c) => c === 0)).toBe(true);
    expect(seatCharges(base({ mode: 'burst' })).every((c) => c === 1)).toBe(true);
  });
  it('a musician away after a lost heart is silent, and the read-out says how each plays', () => {
    const c = seatCharges(base({ away: new Set([5]), lifted: new Set([4]) }));
    expect(chargeCode(c)).toBe('ffffo0');
  });
  it('the hold under water: the hush wins, then a knock-out, then one heart left', () => {
    expect(holdFor({ hushed: true, knockedOut: true, lowHearts: true })).toBe('hush');
    expect(holdFor({ hushed: false, knockedOut: true, lowHearts: true })).toBe('knockedOut');
    expect(holdFor({ hushed: false, knockedOut: false, lowHearts: true })).toBe('lowHearts');
    expect(holdFor({ hushed: false, knockedOut: false, lowHearts: false })).toBe('open');
  });
  it('the newest musician is the one who steps out, never the first to join', () => {
    expect(pickAway([0, 1, 2, 7], NONE)).toBe(7);
    expect(pickAway([0, 1, 2, 7], new Set([7]))).toBe(2);
    expect(pickAway([0], NONE)).toBeNull();
    expect(HURT.keep).toBeGreaterThanOrEqual(1);
  });
});

describe('the join order', () => {
  it('is the layers in order (the lead left out), then the instruments that joined by being hit', () => {
    const band = new LiveBand(seatPlan(12, false), 2);
    band.instrument(11);
    expect(band.joinOrder()).toEqual([0, 1, 3, 4, 5, 6, 7, 8, 9, 11]);
    const again = new LiveBand(seatPlan(12, false), 2);
    again.restore(band.save());
    expect(again.joinOrder()).toEqual(band.joinOrder());
  });
});

describe('the duress and the clock', () => {
  it('an open filter never sits above Nyquist; open is full level', () => {
    expect(openHz(44100)).toBe(20000);
    expect(openHz(32000)).toBe(16000);
    expect(OPEN.level).toBe(1);
  });
  it('a clock told where to end schedules every step before it and stops itself', () => {
    const c = new StepClock();
    const played: number[] = [];
    c.origin = 0;
    c.endAt(5);
    c.advance(
      0,
      (s) => s * 0.01,
      (s) => played.push(s),
    );
    expect(played).toEqual([0, 1, 2, 3, 4]);
    expect(c.ending).toBe(true);
    expect(c.running).toBe(false);
    c.rewind();
    expect(c.step).toBe(0);
  });
});

/** A fake orchestra: records what the music asks for. */
function port(): OrchestraPort & { mixes: number[][]; calls: number[] } {
  const p = {
    mixes: [] as number[][],
    calls: [] as number[],
    cue: () => false,
    ringCue: () => false,
    onFrenzyStart: () => undefined,
    finishAt: () => undefined,
    updateMix: (s: readonly { charge: number }[]) => {
      p.mixes.push(s.map((x) => x.charge));
    },
    onSpinnerHit: (seat: number) => {
      p.calls.push(seat);
    },
    setRoundProgress: () => undefined,
    activeScore: () => resolveScore('garden'),
    seatInstrument: () => null,
    pollNotes: () => undefined,
    pollEntrances: () => undefined,
  };
  return p;
}

const WATCH: MusicWatch = {
  inRound: 1,
  wave: 1,
  beat: 'run',
  phase: 'waves',
  bossShare: null,
  bossVulnerable: false,
  hearts: 3,
  ko: false,
};
const BUNNY = { id: 'dust_bunny', kind: 'baddie', behaviour: 'bounce', size: 130 } as const;

describe('the music over a scripted world: expression, hurts and the burst', () => {
  function world(lowPower = false) {
    const p = port();
    const clock = { now: 0 };
    const m = new CarnivalMusic(p, lowPower, () => clock.now, 0);
    m.start('garden', 12);
    const frame = (watch: Partial<MusicWatch> = {}, hush = false) => {
      clock.now += 50;
      m.update([], hush, 0, { ...WATCH, ...watch });
    };
    /** `splashes` quick splashes, then frames to the next bar line of the Garden (2.5 s). */
    const bar = (splashes: number, watch: Partial<MusicWatch> = {}) => {
      for (let i = 0; i < splashes; i++) {
        m.splat(clock.now, BUNNY);
        frame(watch);
      }
      for (let t = splashes * 50; t < 2500; t += 50) frame(watch);
    };
    return { p, m, clock, frame, bar };
  }

  it('a lost heart sends the newest musician away for two bars; it comes back with its call', () => {
    const { p, m, frame } = world();
    // Two waves cleared keep two layers, so the band stays while the heart is lost and the bars go by.
    frame({ wave: 1, beat: 'clear' });
    frame({ wave: 2, beat: 'clear' });
    frame();
    const before = m.debug().charges;
    expect(before.replace(/0/g, '').length).toBe(4);
    frame({ hearts: 2 });
    expect(m.debug().away).toHaveLength(1);
    const newest = m.debug().away[0] ?? -1;
    expect(p.mixes.at(-1)?.[newest]).toBe(0);
    p.calls.length = 0;
    // Two bars of the Garden are five seconds: still away at four, back by six.
    for (let t = 0; t < 4000; t += 50) frame({ hearts: 2 });
    expect(m.debug().away).toHaveLength(1);
    for (let t = 0; t < 2000; t += 50) frame({ hearts: 2 });
    expect(m.debug().away).toHaveLength(0);
    expect(p.calls).toContain(newest);
    expect(m.debug().charges.replace(/0/g, '').length).toBe(4);
  });
  it('a knock-out leaves the bed alone; the retry gives the band back exactly as it was', () => {
    const { p, m, frame, bar } = world();
    bar(1);
    bar(1);
    const playing = m.debug().playing;
    frame({ hearts: 0, ko: true });
    expect(p.mixes.at(-1)?.every((c) => c === 0)).toBe(true);
    frame({ hearts: 3, ko: false });
    frame({ hearts: 3, ko: false });
    expect(m.debug().playing).toBe(playing);
  });
  it('a streak lifts musicians to their ornaments, and the lift lets go after the streak', () => {
    const { m, clock, frame, bar } = world();
    for (let b = 0; b < 4; b++) bar(1);
    for (let i = 0; i < 20; i++) {
      m.splat(clock.now, BUNNY);
      frame();
    }
    expect(m.debug().charges).toContain('o');
    for (let t = 0; t < 3000; t += 50) frame();
    expect(m.debug().charges).not.toContain('o');
    const phone = world(true);
    for (let b = 0; b < 4; b++) phone.bar(1);
    for (let i = 0; i < 20; i++) {
      phone.m.splat(phone.clock.now, BUNNY);
      phone.frame();
    }
    expect(phone.m.debug().charges).not.toContain('o');
  });
  it('an idle player hears the kept band soften before the bar lines take the rest away; a splat brings it back', () => {
    const { m, clock, frame, bar } = world();
    for (let w = 1; w <= 3; w++) frame({ wave: w, beat: 'clear' });
    for (let b = 0; b < 4; b++) bar(1);
    for (let t = 0; t < 4500; t += 50) frame();
    // Two layers kept for the world (the top two always need the player): four play at their full part; the fifth, sixth on light.
    expect(m.debug().charges.slice(0, 2)).toBe('ff');
    expect(m.debug().charges).toContain('l');
    m.splat(clock.now, BUNNY);
    frame();
    expect(m.debug().charges).not.toContain('l');
  });
  it('the burst plays the whole band, held back seats too, and the waves cannot take it back', () => {
    const { p, m, frame, bar } = world();
    bar(1);
    bar(1);
    m.burst(2250);
    frame({ phase: 'boss', bossShare: 0 });
    expect(m.debug().mode).toBe('burst');
    expect(p.mixes.at(-1)?.every((c) => c === 1)).toBe(true);
    frame({ phase: 'waves', bossShare: null });
    expect(m.debug().mode).toBe('burst');
  });
});
