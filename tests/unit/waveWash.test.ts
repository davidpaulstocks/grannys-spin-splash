import { describe, expect, it } from 'vitest';

import { CEREMONY_BEATS, FLOWING_BEATS } from '../../src/scenes/carnival/verb/simpleRules';
import { WaveFlow } from '../../src/scenes/carnival/waves/WaveFlow';
import { WASH } from '../../src/scenes/carnival/waves/waveWash.data';
import {
  betweenWaves,
  washDelays,
  washGold,
  washable,
  washBandBox,
  washBandProfile,
} from '../../src/scenes/carnival/waves/waveWashRules';

const live = { alive: true, state: 'live', isBoss: false, kind: 'plain', x: 100 };

describe('what the wash takes', () => {
  it('takes live creatures, never the boss, the band or what is already leaving', () => {
    expect(washable(live)).toBe(true);
    expect(washable({ ...live, kind: 'treat' })).toBe(true);
    expect(washable({ ...live, kind: 'blocker' })).toBe(true);
    expect(washable({ ...live, isBoss: true })).toBe(false);
    expect(washable({ ...live, kind: 'singer' })).toBe(false);
    expect(washable({ ...live, state: 'flung' })).toBe(false);
    expect(washable({ ...live, state: 'dying' })).toBe(false);
    expect(washable({ ...live, alive: false })).toBe(false);
  });

  it('sweeps left to right inside the sweep time', () => {
    const d = washDelays([-50, 0, 640, 1280, 5000], 0, 1280);
    expect(d[0]).toBe(0);
    expect(d[1]).toBe(0);
    expect(d[2]).toBe(WASH.sweepMs / 2);
    expect(d[3]).toBe(WASH.sweepMs);
    expect(d[4]).toBe(WASH.sweepMs);
  });

  it('pays the creature its own gold and a thief its loot, so leaving some is no loss', () => {
    expect(washGold(25, 0)).toBe(25);
    expect(washGold(25, 40)).toBe(65);
    expect(washGold(0, 0)).toBe(0);
  });

  it('holds off wanderers only between waves', () => {
    for (const f of ['clear', 'breather', 'tease']) expect(betweenWaves('waves', f)).toBe(true);
    for (const f of ['intro', 'run']) expect(betweenWaves('waves', f)).toBe(false);
    expect(betweenWaves('boss', 'clear')).toBe(false);
  });
});

describe('a wave ends clean', () => {
  for (const [name, beats] of [
    ['ceremony', CEREMONY_BEATS],
    ['simple', FLOWING_BEATS],
  ] as const) {
    it(`${name}: a straggler or two do not hold the wave open, and the fresh start is long enough`, () => {
      const flow = new WaveFlow({
        quota: 4,
        gapMs: 400,
        shape: 'trickle',
        introHoldMs: 0,
        lastWave: false,
        openBurst: 0,
        beats,
      });
      let alive = 0;
      let washedAt = -1;
      let clearAt = -1;
      let nextAt = -1;
      let ms = 0;
      for (; ms < 60_000 && nextAt < 0; ms += 20) {
        const room = 12;
        const step = flow.step(20, alive, room, 1);
        alive += step.due;
        // The player pops everything but two stragglers.
        if (flow.phase === 'run' && alive > WASH.maxLeft && ms % 200 === 0) alive--;
        if (step.events.includes('clear')) clearAt = ms;
        if (clearAt >= 0 && washedAt < 0 && ms >= clearAt + WASH.sweepMs) {
          washedAt = ms;
          alive = 0;
        }
        if (step.done) nextAt = ms;
      }
      expect(clearAt).toBeGreaterThan(0);
      expect(washedAt).toBeGreaterThan(clearAt);
      // The wash is over before the clear is, and the wall then stands empty at least the fresh-start beat.
      expect(beats.clearMs).toBeGreaterThanOrEqual(WASH.sweepMs);
      expect(nextAt - washedAt).toBeGreaterThanOrEqual(WASH.freshStartMs - 40);
      expect(alive).toBe(0);
    });
  }
});

describe('the sweep reads as water, not a glitch (Poki phone playtest, 2026-12-23)', () => {
  it('covers the field only, never the launcher band below the play line', () => {
    const b = washBandBox(-280, 488);
    expect(b.y - b.h / 2).toBe(-280);
    expect(b.y + b.h / 2).toBe(488);
    expect(washBandBox(100, 50).h).toBe(0);
  });
  it('is soft at both sides and full in the middle', () => {
    expect(washBandProfile(0)).toBeCloseTo(0, 6);
    expect(washBandProfile(1)).toBeCloseTo(0, 6);
    expect(washBandProfile(0.5)).toBeCloseTo(1, 6);
    expect(washBandProfile(0.1)).toBeLessThan(0.25);
    expect(WASH.bandAlpha).toBeLessThanOrEqual(0.4);
  });
});
