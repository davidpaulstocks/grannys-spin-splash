import { describe, expect, it } from 'vitest';

import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';
import { CarnivalMusic } from '../../src/scenes/carnival/music/CarnivalMusic';
import type { OrchestraPort } from '../../src/scenes/carnival/music/orchestraPort';
import { bossLayers } from '../../src/scenes/carnival/music/layerRules';
import {
  bandTrim,
  roundProgress,
  seatPlan,
  sizeShift,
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

describe("the band's level and tone", () => {
  it('a small band is quieter than a full one, the boss a step down, the burst at full', () => {
    expect(bandTrim(0, 10, 'play')).toBeLessThan(bandTrim(9, 10, 'play'));
    expect(bandTrim(9, 10, 'play') - bandTrim(2, 10, 'play')).toBeGreaterThan(0.2);
    expect(bandTrim(9, 10, 'boss')).toBeLessThan(bandTrim(9, 10, 'play'));
    expect(bandTrim(3, 10, 'burst')).toBe(1);
  });
  it('the tone is open from the start and opens further as more play, below the finale in play', () => {
    const none = Array.from({ length: 12 }, () => false);
    const all = Array.from({ length: 12 }, (_, i) => i < 10);
    expect(roundProgress('play', none, 12, 1)).toBeGreaterThan(0.3);
    expect(roundProgress('play', all, 12, 1)).toBeGreaterThan(roundProgress('play', none, 12, 1));
    expect(roundProgress('play', all, 12, 1)).toBeLessThan(2 / 3);
    expect(roundProgress('boss', all, 12, 0.2)).toBeGreaterThanOrEqual(2 / 3);
    expect(roundProgress('burst', none, 12, 0)).toBe(1);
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

/** The Garden's bar, ms (a world id the scores do not know plays the Garden's score). */
const BAR_MS = 2500;
const BUNNY = { id: 'dust_bunny', kind: 'baddie', behaviour: 'bounce', size: 130 } as const;

/** A world on a fake clock: `bar(splashes)` splashes that many times, then plays frames up to the next bar line. */
function world(id = 'garden-test', lineup = 12, lowPower = false) {
  const p = port();
  const clock = { now: 0 };
  const m = new CarnivalMusic(p, lowPower, () => clock.now, 0);
  m.start(id, lineup);
  const frame = (watch: Partial<MusicWatch> = {}, hush = false, silenced: boolean[] = []) => {
    clock.now += 50;
    m.update(silenced, hush, 0, { ...WATCH, ...watch });
  };
  const bar = (splashes: number, watch: Partial<MusicWatch> = {}) => {
    for (let i = 0; i < splashes; i++) m.splat(clock.now, BUNNY);
    for (let t = 0; t < BAR_MS; t += 50) frame(watch);
  };
  return { p, m, clock, frame, bar, playing: () => playingCount(p.mixes.at(-1)) };
}

describe('the music over a scripted world', () => {
  it('opens bare, grows a layer for each bar with a splash, and calls its newcomers in', () => {
    const w = world();
    w.frame();
    expect(w.playing()).toBe(0);
    const counts: number[] = [];
    for (let b = 0; b < 6; b++) {
      w.bar(1);
      counts.push(w.playing());
    }
    // The Garden's accompaniment is nine seats in layers of 2, 2, 2 and 3 (the flute, the lead, is the player's).
    expect(counts).toEqual([2, 4, 6, 9, 9, 9]);
    expect(w.p.calls.slice(0, 2)).toEqual([0, 1]);
    expect(w.p.mixes.at(-1)?.[2]).toBe(0);
    expect(w.m.debug().live).toBe(4);
  });
  it('the band depends on the player: it thins within two or three bars of the last splash, down to what the waves kept', () => {
    const w = world();
    for (let b = 0; b < 4; b++) w.bar(1);
    expect(w.playing()).toBe(9);
    w.bar(0, { wave: 1, beat: 'clear' });
    w.bar(0);
    w.bar(0);
    // One wave cleared keeps the first layer (harp and bass); the rest left.
    expect(w.playing()).toBe(2);
    expect(w.m.debug().floor).toBe(1);
    w.bar(2);
    expect(w.playing()).toBe(4);
  });
  it('the calm strips it to the first layer, the boss brings it back by phases, all of it for his last third', () => {
    const w = world();
    for (let b = 0; b < 4; b++) w.bar(1);
    w.frame({ wave: 5, inRound: 5, beat: 'breather', phase: 'calm' });
    expect(w.playing()).toBe(2);
    w.frame({ wave: 5, inRound: 5, beat: 'breather', phase: 'boss', bossShare: 0.9 });
    expect(w.playing()).toBe(4);
    w.frame({ wave: 5, inRound: 5, beat: 'breather', phase: 'boss', bossShare: 0.5 });
    expect(w.playing()).toBe([2, 4, 6, 9][bossLayers(0.5, 4) - 1]);
    w.frame({ wave: 5, inRound: 5, beat: 'breather', phase: 'boss', bossShare: 0.2 });
    expect(w.playing()).toBe(9);
  });
  it('a hush plays the band light (muffled, not gone) and a silenced seat stays silent', () => {
    const w = world('hush-test');
    for (let b = 0; b < 4; b++) w.bar(1);
    w.frame({}, false, [true]);
    expect(w.p.mixes.at(-1)?.[0]).toBe(0);
    const before = w.playing();
    expect(before).toBeGreaterThan(1);
    w.frame({}, true);
    expect(w.playing()).toBe(before + 1);
    expect(Math.max(...(w.p.mixes.at(-1) ?? [1]))).toBeLessThan(0.4);
    expect(w.m.debug().charges).toMatch(/^[l0]+$/);
  });
  it('a world that restarts keeps what its waves kept; a won world does not', () => {
    const p = port();
    const m = new CarnivalMusic(p, false, () => 1000, 0);
    m.start('keep-test', 12);
    m.update([], false, 0, { ...WATCH, beat: 'clear' });
    m.update([], false, 0, { ...WATCH, wave: 2, beat: 'clear' });
    m.stop();
    const again = new CarnivalMusic(p, false, () => 2000, 0);
    again.start('keep-test', 12);
    expect(again.debug().floor).toBe(2);
    expect(again.debug().joined.split('1').length - 1).toBe(4);
    again.bossFinal();
    again.stop();
    const fresh = new CarnivalMusic(p, false, () => 3000, 0);
    fresh.start('keep-test', 12);
    expect(fresh.debug().joined).not.toContain('1');
  });
  it('a handheld seats ten at most, and its band still grows in layers', () => {
    const w = world('garden-test', 21, true);
    expect(w.m.seats(21)).toBe(10);
    for (let b = 0; b < 5; b++) w.bar(1);
    expect(w.m.debug().layers).toBeGreaterThanOrEqual(3);
    expect(w.playing()).toBeLessThanOrEqual(8);
  });
  it('with no band playing the splash plays no note and the tough-target note falls back to the caller', () => {
    const m = new CarnivalMusic(port(), false, () => 0, 0);
    m.start('bonk-test', 12);
    expect(m.bonk(true, 0)).toBe(false);
    expect(m.bonk(false, 0)).toBe(false);
    expect(m.splat(0, BUNNY)).toBeNull();
  });
});
