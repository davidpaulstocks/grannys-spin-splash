import { describe, expect, it } from 'vitest';

import {
  CEREMONY_BEATS,
  FLOWING_BEATS,
  flowBeats,
  gapBetweenWaves,
  keepBanner,
  keepWord,
} from '../../src/scenes/carnival/verb/simpleRules';
import { VERB_ARMS, verbOnFor } from '../../src/scenes/carnival/verb/verbArms';
import { WaveFlow } from '../../src/scenes/carnival/waves/WaveFlow';
import { COMEBACK_WORDS } from '../../src/scenes/carnival/splash.data';
import { COMBO_WORDS } from '../../src/scenes/carnival/carnival.data';

describe('core loop v2 is the Carnival', () => {
  it('all three are on for a bare carnival link', () => {
    for (const arm of VERB_ARMS) expect(verbOnFor(arm, '?verb=carnival'), arm).toBe(true);
  });

  it('each can be switched off by its own name, alone', () => {
    expect(verbOnFor('simple', '?verb=carnival&arm=simple:off')).toBe(false);
    expect(verbOnFor('chain', '?verb=carnival&arm=simple:off')).toBe(true);
    expect(verbOnFor('chain', '?verb=carnival&arm=chain:off,prize:off')).toBe(false);
    expect(verbOnFor('prize', '?verb=carnival&arm=chain:off,prize:off')).toBe(false);
    expect(verbOnFor('simple', '?verb=carnival&arm=chain:off,prize:off')).toBe(true);
  });

  it('v2:off switches all three off, and any one can still be forced on beside it', () => {
    for (const arm of VERB_ARMS)
      expect(verbOnFor(arm, '?verb=carnival&arm=v2:off'), arm).toBe(false);
    expect(verbOnFor('chain', '?verb=carnival&arm=v2:off,chain:on')).toBe(true);
    expect(verbOnFor('simple', '?verb=carnival&arm=v2:off,chain:on')).toBe(false);
    expect(verbOnFor('simple', '?verb=carnival&arm=v2:on,simple:off')).toBe(false);
  });

  it('live beside the other carnival arms in one link', () => {
    expect(verbOnFor('simple', '?verb=carnival&arm=fuse:on,jeop:off,idle:off')).toBe(true);
    expect(verbOnFor('simple', '?verb=carnival&arm=fuse:on,simple:off,idle:off')).toBe(false);
  });

  it('a plain build plays the Carnival: all three are on, and no link can switch them off', () => {
    for (const arm of VERB_ARMS) {
      expect(verbOnFor(arm, ''), arm).toBe(true);
      expect(verbOnFor(arm, '', false), arm).toBe(true);
      expect(verbOnFor(arm, '?arm=v2:off', false), arm).toBe(true);
      // An older flow named in a test-link build has none of them.
      expect(verbOnFor(arm, '?verb=concert'), arm).toBe(false);
    }
  });
});

describe('kept simple: what stays on screen', () => {
  it('a number floats, an English word does not', () => {
    for (const n of ['+12', '+2,864', '-30', 'x7']) expect(keepWord(n), n).toBe(true);
    const words = [...COMEBACK_WORDS, 'Clang!', 'BULLSEYE!', 'Got it back! +60', 'SOLO! +40'];
    for (const w of [...words, 'Mine!', 'Shhh!', 'SINGING!']) expect(keepWord(w), w).toBe(false);
  });

  it('FREE! and LEVEL n are the celebration words; every other banner is cut', () => {
    for (const b of ['FREE!', '', 'LEVEL 3']) expect(keepBanner(b), b).toBe(true);
    const cut = ['WAVE 1', 'WAVE CLEAR!', 'WAVE OVER!', 'BIGGER SPLASH!', 'PHASE 2!', 'BOSS!'];
    const gone = ['PERFECT!', 'BOSS DOWN!', 'It got away!', 'GONG!'];
    for (const b of [...cut, ...gone, ...COMBO_WORDS.map((w) => w.word)])
      expect(keepBanner(b), b).toBe(false);
  });
});

describe('kept simple: waves flow into each other', () => {
  it('the ceremony leaves the wall empty for over four seconds, the flow for under two (a wash and a fresh start)', () => {
    expect(gapBetweenWaves(CEREMONY_BEATS)).toBeGreaterThan(4000);
    expect(gapBetweenWaves(FLOWING_BEATS)).toBeLessThan(2000);
    expect(flowBeats(false)).toBe(CEREMONY_BEATS);
    expect(flowBeats(true)).toBe(FLOWING_BEATS);
  });

  /** Steps a wave whose things are all gone from the first frame; returns ms from its clear to its end. */
  function clearToDone(beats: typeof FLOWING_BEATS | undefined): number {
    const flow = new WaveFlow({
      quota: 3,
      gapMs: 100,
      shape: 'trickle',
      introHoldMs: 0,
      lastWave: false,
      openBurst: 3,
      ...(beats ? { beats } : {}),
    });
    let t = 0;
    let clearAt = -1;
    for (let i = 0; i < 2000; i++) {
      const step = flow.step(16, 0, 9, 1);
      t += 16;
      if (step.events.includes('clear')) clearAt = t;
      if (step.done) return t - clearAt;
    }
    return Infinity;
  }

  it('a flowing wave is over within 1.5 s of its clear (the wash, then the fresh start); the ceremony takes over three', () => {
    expect(clearToDone(FLOWING_BEATS)).toBeLessThan(1500);
    expect(clearToDone(undefined)).toBeGreaterThan(3000);
  });
});
