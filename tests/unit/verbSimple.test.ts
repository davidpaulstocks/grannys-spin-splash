import { describe, expect, it } from 'vitest';

import {
  CEREMONY_BEATS,
  FLOWING_BEATS,
  flowBeats,
  gapBetweenWaves,
  keepBanner,
  keepWord,
} from '../../src/scenes/carnival/verb/simpleRules';
import {
  CHAIN_ARM,
  PRIZE_ARM,
  SIMPLE_ARM,
  VERB_ARMS,
  verbOnFor,
} from '../../src/scenes/carnival/verb/verbArms';
import { WaveFlow } from '../../src/scenes/carnival/waves/WaveFlow';
import { COMEBACK_WORDS } from '../../src/scenes/carnival/splash.data';
import { COMBO_WORDS } from '../../src/scenes/carnival/carnival.data';

describe('the verb-design arms', () => {
  it('are all off with no link, so the carnival runs exactly as before', () => {
    for (const def of VERB_ARMS) {
      expect(verbOnFor(def, ''), def.name).toBe(false);
      expect(verbOnFor(def, '?verb=carnival'), def.name).toBe(false);
    }
  });

  it('each is forced on by its own name, alone', () => {
    expect(verbOnFor(SIMPLE_ARM, '?verb=carnival&arm=simple:on')).toBe(true);
    expect(verbOnFor(CHAIN_ARM, '?verb=carnival&arm=simple:on')).toBe(false);
    expect(verbOnFor(CHAIN_ARM, '?arm=chain:on,prize:on')).toBe(true);
    expect(verbOnFor(PRIZE_ARM, '?arm=chain:on,prize:on')).toBe(true);
  });

  it('v2 turns all three on, and any one can still be forced off beside it', () => {
    for (const def of VERB_ARMS) expect(verbOnFor(def, '?arm=v2:on'), def.name).toBe(true);
    expect(verbOnFor(CHAIN_ARM, '?arm=v2:on,chain:off')).toBe(false);
    expect(verbOnFor(SIMPLE_ARM, '?arm=v2:on,chain:off')).toBe(true);
    expect(verbOnFor(SIMPLE_ARM, '?arm=v2:off')).toBe(false);
  });

  it('live beside the other carnival arms in one link', () => {
    expect(verbOnFor(SIMPLE_ARM, '?verb=carnival&arm=fuse:on,simple:on,idle:off')).toBe(true);
  });
});

describe('kept simple: what stays on screen', () => {
  it('a number floats, an English word does not', () => {
    for (const n of ['+12', '+2,864', '-30', 'x7']) expect(keepWord(n), n).toBe(true);
    const words = [...COMEBACK_WORDS, 'Clang!', 'BULLSEYE!', 'Got it back! +60', 'SOLO! +40'];
    for (const w of [...words, 'Mine!', 'Shhh!', 'SINGING!']) expect(keepWord(w), w).toBe(false);
  });

  it('only news about the goal, and the one earned word, takes the banner', () => {
    for (const b of ['PERFECT!', 'BOSS DOWN!', 'It got away!', 'FREE!', ''])
      expect(keepBanner(b), b).toBe(true);
    const cut = ['WAVE 1', 'WAVE CLEAR!', 'BIGGER SPLASH!', 'PHASE 2!', 'BOSS!'];
    for (const b of [...cut, ...COMBO_WORDS.map((w) => w.word)])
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
