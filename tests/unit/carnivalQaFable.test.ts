/** The fixes of the 2026-12-22 Fable QA pass (docs/CARNIVAL_QA_FABLE_2026-12-22.md), pinned. */

import { describe, expect, it } from 'vitest';

import { COMBO_WINDOW_MS } from '../../src/scenes/carnival/carnival.data';
import { Combo } from '../../src/scenes/carnival/carnivalRules';
import { markShown } from '../../src/scenes/carnival/splashRules';
import { targetDef } from '../../src/scenes/carnival/targets.data';
import { bannerRank } from '../../src/scenes/carnival/words/bannerRules';
import { chainHeld, clearWord } from '../../src/scenes/carnival/waves/waveRules';
import { WAVE_BEATS } from '../../src/scenes/carnival/waves/waveThemes.data';

describe('the chain waits while the game gives nothing to shoot', () => {
  it('a held chain survives the beats between two waves', () => {
    const c = new Combo();
    for (let i = 0; i < 20; i++) c.hit(1000 + i * 100);
    const gap =
      WAVE_BEATS.clearMs + WAVE_BEATS.breatherMs + WAVE_BEATS.teaseMs + WAVE_BEATS.introHoldMs;
    let now = 2900;
    for (let ms = 0; ms < gap; ms += 16) {
      c.hold(16);
      now += 16;
      c.tick(now);
    }
    expect(c.chain).toBe(20);
  });

  it('without the hold the same gap costs most of it (the bug)', () => {
    const c = new Combo();
    for (let i = 0; i < 20; i++) c.hit(1000 + i * 100);
    for (let now = 2900; now < 2900 + 4200; now += 16) c.tick(now);
    expect(c.chain).toBeLessThanOrEqual(5);
  });

  it('a quiet spell during play still eases the chain, and a hold never lifts an empty one', () => {
    const c = new Combo();
    c.hit(0);
    c.hit(10);
    expect(c.tick(10 + COMBO_WINDOW_MS + 1)).toBe(true);
    expect(c.chain).toBe(1);
    const empty = new Combo();
    empty.hold(500);
    expect(empty.chain).toBe(0);
  });

  it('holds in every beat but the run, in the calm and in the boss intro only', () => {
    for (const beat of ['intro', 'clear', 'breather', 'tease'])
      expect(chainHeld('waves', beat, undefined)).toBe(true);
    expect(chainHeld('waves', 'run', undefined)).toBe(false);
    expect(chainHeld('calm', 'breather', undefined)).toBe(true);
    expect(chainHeld('boss', 'breather', 'intro')).toBe(true);
    expect(chainHeld('boss', 'breather', 'fight')).toBe(false);
    expect(chainHeld('results', 'breather', 'done')).toBe(false);
  });
});

describe('a wave the clock ended', () => {
  it('is a clear when anything was splashed, and only over when nothing was', () => {
    expect(clearWord('quota', 8)).toEqual({ text: 'WAVE CLEAR!', earned: true });
    expect(clearWord('time', 3)).toEqual({ text: 'WAVE CLEAR!', earned: true });
    expect(clearWord('time', 0)).toEqual({ text: 'WAVE OVER!', earned: false });
  });

  it('its word ranks with the other wave banners', () => {
    expect(bannerRank('WAVE OVER!')).toBe(bannerRank('WAVE CLEAR!'));
  });
});

describe('the sub-boss of wave three', () => {
  it('can be beaten inside the wave by a child (a hit a second from when it is on screen)', () => {
    const hp = targetDef('piggy_zeppelin').hp;
    const onScreenAtMs = 7500; // thrown at 4.5 s, about 3 s to sink into view
    expect(onScreenAtMs + hp * 1000).toBeLessThan(WAVE_BEATS.timeoutMs);
  });
});

describe('a mark on the wall', () => {
  it('shows on a live target and comes off a beaten boss', () => {
    expect(markShown(true, true, false, 3)).toBe(true);
    expect(markShown(true, true, true, 9999)).toBe(true);
    expect(markShown(true, true, true, 0)).toBe(false);
    expect(markShown(false, true, false, 1)).toBe(false);
    expect(markShown(true, false, false, 1)).toBe(false);
  });
});
