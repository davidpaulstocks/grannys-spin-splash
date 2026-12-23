import { describe, expect, it } from 'vitest';

import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';
import { CarnivalMusic } from '../../src/scenes/carnival/music/CarnivalMusic';
import type { OrchestraPort } from '../../src/scenes/carnival/music/orchestraPort';
import {
  Ratchet,
  SplatGate,
  SplatTones,
  bossSeats,
  clearSeats,
  playingMask,
  seatPlan,
  singersSeats,
  sizeShift,
  splatSeats,
  splatTime,
} from '../../src/scenes/carnival/music/musicRules';
import type { MusicWatch } from '../../src/scenes/carnival/music/musicWatch';
import { voiceFor } from '../../src/scenes/carnival/music/voiceFor';

describe('the seat plan', () => {
  it('holds a fifth back for the end, and a handheld plays at most ten', () => {
    expect(seatPlan(12, false)).toEqual({ total: 12, cap: 10 });
    expect(seatPlan(18, false)).toEqual({ total: 18, cap: 14 });
    expect(seatPlan(21, true)).toEqual({ total: 10, cap: 8 });
    expect(seatPlan(3, false).cap).toBeGreaterThanOrEqual(1);
  });
});

describe('the ratchet', () => {
  it('seats the first four at splats 1, 3, 6 and 10, then evenly up to the cap by 60', () => {
    expect([0, 1, 2, 3, 5, 6, 9, 10].map((n) => splatSeats(n, 14))).toEqual([
      0, 1, 1, 2, 2, 3, 3, 4,
    ]);
    expect(splatSeats(35, 14)).toBeGreaterThan(4);
    expect(splatSeats(35, 14)).toBeLessThan(14);
    expect(splatSeats(60, 14)).toBe(14);
    expect(splatSeats(500, 14)).toBe(14);
  });
  it('never takes a musician away', () => {
    const r = new Ratchet(seatPlan(18, false));
    let last = 0;
    for (let i = 0; i < 80; i++) {
      r.splat();
      expect(r.ordered).toBeGreaterThanOrEqual(last);
      last = r.ordered;
    }
    r.waveCleared(1);
    expect(r.ordered).toBe(last);
  });
  it('wave clears guarantee a minimum, so a slow player still hears the band grow', () => {
    const cap = 14;
    const seats = [1, 2, 3, 4, 5].map((w) => clearSeats(w, cap));
    expect(seats[0]).toBe(4);
    expect([...seats].sort((a, b) => a - b)).toEqual(seats);
    expect(seats[4]).toBe(cap);
    const r = new Ratchet(seatPlan(18, false));
    r.waveCleared(3);
    expect(r.ordered).toBe(clearSeats(3, cap));
  });
  it('an instrument that is hit joins out of order, for keeps', () => {
    const r = new Ratchet(seatPlan(12, false));
    expect(r.instrument(7)).toBe(true);
    expect(r.has(7)).toBe(true);
    expect(r.has(0)).toBe(false);
    expect(r.mask().filter(Boolean)).toHaveLength(1);
    expect(r.instrument(7)).toBe(false);
  });
  it('a world that restarts takes over what it had earned', () => {
    const a = new Ratchet(seatPlan(12, false));
    for (let i = 0; i < 12; i++) a.splat();
    a.instrument(9);
    const b = new Ratchet(seatPlan(12, false));
    b.restore(a.save());
    expect(b.mask()).toEqual(a.mask());
  });
  it('three singers at their showpiece seat most of the band', () => {
    expect(singersSeats(10)).toBe(6);
  });
});

describe('the arrangement', () => {
  const plan = seatPlan(18, false);
  const joined = Array.from({ length: 18 }, (_, i) => i < 14);
  it('the calm and the boss fight rearrange the band without ever shrinking what was earned', () => {
    expect(playingMask('play', joined, plan, 1)).toEqual(joined);
    expect(playingMask('calm', joined, plan, 1).filter(Boolean)).toHaveLength(2);
    expect(bossSeats(0.9, 14)).toBe(2);
    expect(bossSeats(0.5, 14)).toBe(7);
    expect(bossSeats(0.2, 14)).toBe(14);
    expect(playingMask('burst', joined, plan, 0).every(Boolean)).toBe(true);
  });
});

describe('splat notes', () => {
  it('a lone splat steps through the chord; a streak climbs the ladder and tops it', () => {
    const t = new SplatTones();
    const contour = [0, 1, 2, 4, 2, 1];
    expect([0, 5000, 10000].map((n) => t.next(n, contour).tone)).toEqual([0, 1, 2]);
    const s = new SplatTones();
    const run = [0, 300, 600, 900, 1200, 1500].map((n) => s.next(n, contour));
    expect(run.map((x) => x.tone)).toEqual([0, 1, 2, 3, 4, 4]);
    expect(run[4]?.top).toBe(true);
    expect(s.next(9000, contour).streak).toBe(0);
  });
  it('limits notes: one a target an eighth, three a step, eight a bar', () => {
    const g = new SplatGate(false);
    expect(g.allow('a', 0, 4, 16)).toBe(true);
    expect(g.allow('a', 1, 4, 16)).toBe(false);
    expect(g.allow('a', 2, 4, 16)).toBe(true);
    const s = new SplatGate(false);
    expect([1, 2, 3, 4].map((k) => s.allow(`k${k}`, 8, 4, 16))).toEqual([true, true, true, false]);
    const b = new SplatGate(false);
    let sounded = 0;
    for (let step = 0; step < 16; step++) if (b.allow(`t${step}`, step, 4, 16)) sounded++;
    expect(sounded).toBe(8);
    const phone = new SplatGate(true);
    expect([1, 2, 3].map((k) => phone.allow(`k${k}`, 8, 4, 16))).toEqual([true, true, false]);
  });
  it('lands on the next step, or on the half step in a slow world when it is still ahead', () => {
    expect(splatTime(0.01, 1.0, 1.1, 0.1)).toBe(1.1);
    expect(splatTime(0.01, 1.0, 1.188, 0.188)).toBeCloseTo(1.094, 3);
    expect(splatTime(1.2, 1.0, 1.188, 0.188)).toBe(1.188);
  });
  it('big things sound low and small things high', () => {
    expect(sizeShift(400)).toBeLessThan(0);
    expect(sizeShift(74)).toBeGreaterThan(0);
    expect(sizeShift(150)).toBe(0);
  });
});

describe('what things sound like', () => {
  it('a kind decides first, then how it moves, and every def in the game has a voice', () => {
    const v = (id: string) =>
      voiceFor(
        TARGET_DEFS.find((d) => d.id === id) ?? (TARGET_DEFS[0] as (typeof TARGET_DEFS)[number]),
      );
    expect(v('cat')).toBe('sneak');
    expect(v('umbrella')).toBe('heavy');
    expect(v('bloomers')).toBe('heavy');
    expect(v('piggy_bank')).toBe('treasure');
    expect(v('balloons')).toBe('air');
    expect(v('dust_bunny')).toBe('soft');
    expect(v('squirrel')).toBe('hard');
    for (const d of TARGET_DEFS) expect(voiceFor(d)).toBeTruthy();
  });
});

/** A fake orchestra: records what the music asks for. */
function port(): OrchestraPort & { mixes: number[][]; calls: number[]; cues: number } {
  const p = {
    mixes: [] as number[][],
    calls: [] as number[],
    cues: 0,
    cue: () => {
      p.cues++;
      return false;
    },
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
    activeScore: () => {
      throw new Error('unused');
    },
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
  hearts: null,
  ko: false,
};
const playingCount = (m: number[] | undefined) => (m ?? []).filter((c) => c > 0).length;

describe('the music over a scripted world', () => {
  it('the band grows with the splats and the clears, never shrinks, and calls its newcomers in', () => {
    const p = port();
    let now = 0;
    const m = new CarnivalMusic(p, false, () => now);
    m.start('garden-test', 18);
    const frame = (watch: MusicWatch = WATCH) => {
      now += 100;
      m.update([], false, 0, watch);
    };
    frame();
    expect(playingCount(p.mixes.at(-1))).toBe(0);
    const counts: number[] = [];
    for (let i = 0; i < 12; i++) {
      m.splat(now, { id: 'dust_bunny', kind: 'baddie', behaviour: 'bounce', size: 130 });
      frame();
      counts.push(playingCount(p.mixes.at(-1)));
    }
    expect(counts[0]).toBe(1);
    expect(counts.at(-1)).toBe(4);
    expect([...counts].sort((a, b) => a - b)).toEqual(counts);
    expect(p.calls.slice(0, 4)).toEqual([0, 1, 2, 3]);
    // Wave 2 is cleared: at least 35% of the cap, whatever the splats.
    frame({ ...WATCH, wave: 2, inRound: 2, beat: 'clear' });
    expect(playingCount(p.mixes.at(-1))).toBe(clearSeats(2, 14));
    // The calm strips it to the bass and the pulse; the band comes back after.
    frame({ ...WATCH, wave: 5, inRound: 5, beat: 'breather', phase: 'calm' });
    expect(playingCount(p.mixes.at(-1))).toBe(2);
    frame({ ...WATCH, wave: 5, inRound: 5, beat: 'breather', phase: 'boss', bossShare: 0.5 });
    expect(playingCount(p.mixes.at(-1))).toBe(7);
    frame({ ...WATCH, wave: 5, inRound: 5, beat: 'breather', phase: 'boss', bossShare: 0.2 });
    expect(playingCount(p.mixes.at(-1))).toBe(14);
  });
  it('a hush plays the band light (muffled, not gone) and a silenced seat stays silent', () => {
    const p = port();
    const m = new CarnivalMusic(p, false, () => 0);
    m.start('hush-test', 12);
    for (let i = 0; i < 20; i++)
      m.splat(0, { id: 'a', kind: 'plain', behaviour: 'bounce', size: 100 });
    m.update([true], false, 0, WATCH);
    expect(p.mixes.at(-1)?.[0]).toBe(0);
    const before = playingCount(p.mixes.at(-1));
    expect(before).toBeGreaterThan(1);
    m.update([], true, 0, WATCH);
    expect(playingCount(p.mixes.at(-1))).toBe(before + 1);
    expect(Math.max(...(p.mixes.at(-1) ?? [1]))).toBeLessThan(0.4);
    expect(m.debug().charges).toMatch(/^[l0]+$/);
  });
  it('a world that restarts keeps its band; a won world does not', () => {
    const p = port();
    const m = new CarnivalMusic(p, false, () => 1000);
    m.start('keep-test', 12);
    for (let i = 0; i < 15; i++)
      m.splat(0, { id: 'a', kind: 'plain', behaviour: 'bounce', size: 100 });
    m.stop();
    const again = new CarnivalMusic(p, false, () => 2000);
    again.start('keep-test', 12);
    expect(again.debug().joined.split('1').length - 1).toBeGreaterThan(3);
    again.bossFinal();
    again.stop();
    const fresh = new CarnivalMusic(p, false, () => 3000);
    fresh.start('keep-test', 12);
    expect(fresh.debug().joined).not.toContain('1');
  });
  it('a handheld seats ten at most', () => {
    const m = new CarnivalMusic(port(), true, () => 0);
    expect(m.seats(21)).toBe(10);
    expect(
      playingMask(
        'burst',
        Array.from({ length: 10 }, () => true),
        seatPlan(21, true),
        0,
      ),
    ).toHaveLength(10);
  });
  it('with no band playing the tough-target note falls back to the caller', () => {
    const m = new CarnivalMusic(port(), false, () => 0);
    m.start('bonk-test', 12);
    expect(m.bonk(true, 0)).toBe(false);
    expect(m.bonk(false, 0)).toBe(false);
  });
});
