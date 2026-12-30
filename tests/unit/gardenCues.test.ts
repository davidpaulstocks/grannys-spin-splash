/** The small rules of docs/GARDEN_FIRST30_2026-12-29.md: the instant retry, the light rows, the paper cues, the rustle and the tier. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import { COVER_EAR, RUSTLE_SOUND } from '../../src/audio/garden/rustle.data';
import { rustleFor, tellDelayMs } from '../../src/audio/garden/rustleRules';
import { LIGHT_ROWS } from '../../src/r3d/light/lightRows.data';
import { PLAIN_STAGE, lightRow, mulTint, stageLight } from '../../src/r3d/light/lightRules';
import { TIER } from '../../src/r3d/quality/quality.data';
import { keepTier, resetTier, tierNow } from '../../src/r3d/quality/tierNow';
import { asTier, lowerOf, tierFor } from '../../src/r3d/quality/tierRules';
import { cutoutWobble, paperFor } from '../../src/r3d/theatre/paperRules';
import { PAPER } from '../../src/r3d/theatre/theatre.data';
import { INSTANT } from '../../src/scenes/carnival/jeopardy/instant/instant.data';
import { againSetup, instantRetry } from '../../src/scenes/carnival/jeopardy/instant/instantRules';
import { KNOCK_OUT } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import type { FlowSetup } from '../../src/scenes/carnival/waves/WaveFlow';

describe('instant retry', () => {
  const s = {
    quota: 20,
    gapMs: 900,
    introHoldMs: 1200,
    openBurst: 1,
    lastWave: false,
  } as FlowSetup;
  it('goes on with no card until the card is asked for', () => {
    expect(instantRetry(5, true, 0)).toBe(true);
    expect(instantRetry(2, true, 3)).toBe(true);
    expect(instantRetry(3, true, 3)).toBe(false);
    expect(instantRetry(1, false, 0)).toBe(false);
  });
  it('is the same wave, a little shorter, with no intro and something on the wall', () => {
    const a = againSetup(s);
    expect(a).toMatchObject({
      quota: 15,
      introHoldMs: 0,
      openBurst: INSTANT.openBurst,
      gapMs: 900,
    });
  });
  it('never empties a wave, nor lengthens a short one', () => {
    let a = s;
    for (let i = 0; i < 12; i++) a = againSetup(a);
    expect(a.quota).toBe(INSTANT.quotaLeast);
    expect(againSetup({ ...s, quota: 3 }).quota).toBe(3);
  });
  it('is back in play in under a second', () => {
    expect(KNOCK_OUT.splatMs).toBeLessThan(1000);
  });
});

describe('light rows', () => {
  it('has a row for each of the first six worlds, every number usable', () => {
    expect(Object.keys(LIGHT_ROWS)).toEqual(
      expect.arrayContaining(['garden', 'kitchen', 'workshop', 'toyshop', 'funfair', 'disco']),
    );
    for (const r of Object.values(LIGHT_ROWS))
      for (const m of [r.stage.sun, r.stage.sky, r.stage.ray])
        for (const v of m) {
          expect(v).toBeGreaterThan(0.2);
          expect(v).toBeLessThan(1.6);
        }
  });
  it('gives an unknown world the Garden light, and nothing when off', () => {
    expect(lightRow('mars', true)).toBe(LIGHT_ROWS.garden);
    expect(lightRow('toString', true)).toBe(LIGHT_ROWS.garden);
    expect(lightRow('garden', false)).toBeNull();
    expect(stageLight('garden', false)).toBe(PLAIN_STAGE);
  });
  it('makes a tint that only darkens', () => {
    expect(mulTint([1, 1, 1])).toBe(0xffffff);
    expect(mulTint([1.2, 1.2, 0.6])).toBe(0xffff80);
  });
});

describe('paper cues', () => {
  it('are nothing on the light setting or switched off', () => {
    expect(paperFor(false, 1280, true)).toEqual({ rim: 0, sway: 0 });
    expect(paperFor(true, 1280, false)).toEqual({ rim: 0, sway: 0 });
    expect(paperFor(true, 1000, true)).toEqual({ rim: PAPER.rim, sway: PAPER.sway * 1000 });
  });
  it('rock a hit creature and leave a resting one alone', () => {
    expect(cutoutWobble(0, 0, true)).toBeCloseTo(0, 10);
    let most = 0;
    for (let q = 0; q <= 1; q += 0.02) most = Math.max(most, Math.abs(cutoutWobble(q, 0, true)));
    expect(most).toBeGreaterThan(0.05);
    expect(most).toBeLessThanOrEqual(PAPER.wobble);
    expect(Math.abs(cutoutWobble(0, 2, true))).toBeLessThan(0.001);
    expect(cutoutWobble(0.5, 0.1, false)).toBe(0);
  });
});

describe('the rustle', () => {
  it('is duller and softer farther off, and the tell differs from the burst', () => {
    const near = rustleFor('bush', 0.55);
    const back = rustleFor('hedge', 0.55);
    expect(back.hz).toBeLessThan(near.hz);
    expect(back.gain).toBeLessThan(near.gain);
    expect(near.breaths).toBe(RUSTLE_SOUND.tell);
    expect(rustleFor('bush', 1).breaths).toBe(RUSTLE_SOUND.burst);
    expect(near.pan).toBe(COVER_EAR.bush?.pan);
    expect(rustleFor('bush', 1, 9).pan).toBe(1);
    expect(rustleFor('shed', 0.5).pan).toBe(0);
  });
  it('leads the face by its lead', () => {
    expect(tellDelayMs(RUSTLE_SOUND.leadMs + 300)).toBe(300);
    expect(tellDelayMs(100)).toBe(0);
  });
});

describe('the tier', () => {
  beforeEach(() => resetTier());
  it('is chosen by the frame rate', () => {
    expect(tierFor(60)).toBe('full');
    expect(tierFor(TIER.fullFps)).toBe('full');
    expect(tierFor(TIER.fullFps - 0.1)).toBe('mid');
    expect(tierFor(TIER.midFps - 0.1)).toBe('reduced');
    expect(tierFor(1)).toBe('reduced');
    expect(tierFor(0)).toBe('full');
    expect(tierFor(NaN)).toBe('full');
  });
  it('only steps down, and reads nothing but its own words', () => {
    expect(lowerOf('full', 'reduced')).toBe('reduced');
    expect(lowerOf('flat', 'full')).toBe('flat');
    expect(lowerOf('full', 'mid')).toBe('mid');
    expect(asTier('reduced')).toBe('reduced');
    expect(asTier('mid')).toBe('mid');
    expect(asTier('best')).toBeNull();
    expect(asTier(null)).toBeNull();
  });
  it('is remembered and never goes back up', () => {
    expect(tierNow()).toBe('full');
    keepTier('reduced');
    expect(tierNow()).toBe('reduced');
    keepTier('full');
    expect(tierNow()).toBe('reduced');
    keepTier('flat');
    expect(tierNow()).toBe('flat');
  });
});
