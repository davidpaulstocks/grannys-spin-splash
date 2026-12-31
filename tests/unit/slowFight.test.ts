/** The weak-phone pass's rules: gears that act in a boss fight, the painted look for a phone that stays slow, the wheel without its flight, a look that holds. */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  beginLook,
  dropLook,
  lookPhase,
  onPainted,
  resetLook,
  settleLook,
} from '../../src/looklock/lookLock';
import { resetTier, tierNow } from '../../src/r3d/quality/tierNow';
import { phaseAt } from '../../src/scenes/carnival/wheel/wheelFrame';
import { LIGHT_TIME, UPLIFT_TIME } from '../../src/scenes/carnival/wheel/wheel.data';
import { LIGHT_BEATS, UPLIFT_BEATS } from '../../src/scenes/carnival/win/win.data';
import { fallDue, lookFallen, oweFall, resetFall, takeFall } from '../../src/slowfight/fallen';
import { BITE, FALL, MOMENT_FRAME_MS } from '../../src/slowfight/slowfight.data';
import {
  WaveFps,
  crawlSteps,
  fightBreak,
  momentStep,
  planeFlies,
  rescaledHp,
} from '../../src/slowfight/slowfightRules';
import { GEAR_WATCH, MIN_BOSS_HP } from '../../src/slowgear/gear.data';
import { GearWatch } from '../../src/slowgear/gearRules';

/** Plays `ms` at `fps`, and says when (ms of play) the watch first says `word`. */
function whenSays(w: GearWatch, fps: number, ms: number, word: string): number {
  const dt = 1000 / fps;
  for (let t = dt; t <= ms; t += dt) if (w.frame(dt, false) === word) return t;
  return Infinity;
}

describe('the gears in a fight', () => {
  it('step at once after about 3 s of a crawl', () => {
    const w = new GearWatch(BITE.crawlWindows, BITE.longestMs);
    const at = whenSays(w, 6, 20000, 'crawl') - GEAR_WATCH.graceMs;
    expect(at).toBeGreaterThan(2500);
    expect(at).toBeLessThan(4000);
  });

  it('count a phone at under one frame a second (it was never slow)', () => {
    expect(whenSays(new GearWatch(), 0.8, 60000, 'crawl')).toBe(Infinity);
    expect(
      whenSays(new GearWatch(BITE.crawlWindows, BITE.longestMs), 0.8, 60000, 'crawl'),
    ).toBeLessThan(10000);
  });

  it('never crawl at a playable rate', () => {
    expect(whenSays(new GearWatch(BITE.crawlWindows, BITE.longestMs), 25, 60000, 'crawl')).toBe(
      Infinity,
    );
  });

  it('take two at once when it hardly moves', () => {
    expect(crawlSteps(2)).toBe(2);
    expect(crawlSteps(7)).toBe(1);
  });

  it('change as he arrives, at his phases and at a lost heart, and at no other time', () => {
    const none = { boss: false, phase: 0, hearts: 3 };
    const he = { boss: true, phase: 0, hearts: 3 };
    expect(fightBreak(none, he)).toBe(true);
    expect(fightBreak(he, he)).toBe(false);
    expect(fightBreak(he, { ...he, phase: 1 })).toBe(true);
    expect(fightBreak(he, { ...he, hearts: 2 })).toBe(true);
    expect(fightBreak(he, { ...he, hearts: 4 })).toBe(false);
    expect(fightBreak(none, { ...none, hearts: 2 })).toBe(false);
  });

  it('shorten what is left of him and leave his bar where it is', () => {
    const r = rescaledHp(20, 40, 0, 2);
    expect(r.maxHp).toBe(28);
    expect(r.hp / r.maxHp).toBeCloseTo(0.5);
    expect(rescaledHp(5, 5, 0, 4).maxHp).toBe(MIN_BOSS_HP);
    expect(rescaledHp(20, 40, 2, 2)).toEqual({ hp: 20, maxHp: 40 });
    expect(rescaledHp(0, 40, 0, 4)).toEqual({ hp: 0, maxHp: 40 });
  });
});

describe('the painted look for a slow phone', () => {
  const wave = (w: WaveFps, fps: number, ms = 8000): boolean => {
    for (let t = 0; t < ms; t += 1000 / fps) w.frame(1000 / fps, false);
    return w.waveOver();
  };

  it('is owed after two slow waves in a row, or one hopeless one', () => {
    const w = new WaveFps();
    expect(wave(w, 12)).toBe(false);
    expect(wave(w, 30)).toBe(false);
    expect(wave(w, 12)).toBe(false);
    expect(wave(w, 12)).toBe(true);
    expect(wave(new WaveFps(), 5)).toBe(true);
    expect(wave(new WaveFps(), FALL.slowFps + 5)).toBe(false);
  });

  it('is not decided by a wave with too little in it, or by held frames', () => {
    expect(wave(new WaveFps(), 3, 2000)).toBe(false);
    const w = new WaveFps();
    for (let i = 0; i < 100; i++) w.frame(300, true);
    expect(w.waveOver()).toBe(false);
  });

  beforeEach(() => {
    resetFall();
    resetLook();
    resetTier();
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
  });

  it('is taken at a break, once, and kept for the session', () => {
    expect(takeFall()).toBe(false);
    oweFall();
    expect(lookFallen()).toBe(false);
    expect(fallDue()).toBe(true);
    beginLook(); // the next world is a break of its own
    expect(lookFallen()).toBe(true);
    expect(tierNow()).toBe('flat');
    expect(fallDue()).toBe(false);
  });

  it('takes the 3D of a settled world away, and only then', () => {
    const gone = vi.fn();
    const mine = beginLook();
    onPainted(gone);
    dropLook();
    expect(gone).not.toHaveBeenCalled();
    settleLook('stage', mine);
    dropLook();
    expect(gone).toHaveBeenCalledTimes(1);
    expect(lookPhase()).toBe('painted');
  });
});

describe('the wheel on a slow device', () => {
  it('flies on a good one, not at a handheld launch, nor in a gear, nor when slow', () => {
    const d = { handheld: true, launch: false, gear: 0, fps: 40 };
    expect(planeFlies(d)).toBe(true);
    expect(planeFlies({ ...d, launch: true })).toBe(false);
    expect(planeFlies({ ...d, gear: 1 })).toBe(false);
    expect(planeFlies({ ...d, fps: 14 })).toBe(false);
    expect(planeFlies({ ...d, fps: 0 })).toBe(true);
    expect(planeFlies({ ...d, handheld: false, launch: true })).toBe(true);
  });

  it('has no flight phase at all without one, and a beat as long as what it shows', () => {
    const { idleMs, spinMs, landMs } = LIGHT_TIME;
    expect(phaseAt(1e6, LIGHT_TIME)).toEqual({ phase: 'land', k: 1 });
    expect(phaseAt(1e6, UPLIFT_TIME).phase).toBe('fly');
    expect(LIGHT_BEATS.find((b) => b.id === 'next')?.ms).toBe(idleMs + spinMs + landMs);
    expect(LIGHT_BEATS.map((b) => b.id)).toEqual(UPLIFT_BEATS.map((b) => b.id));
  });

  it('runs on the time that really passed, within reason', () => {
    expect(momentStep(16, 330)).toBe(330);
    expect(momentStep(16, 5000)).toBe(MOMENT_FRAME_MS);
    expect(momentStep(16, undefined)).toBe(16);
  });
});
