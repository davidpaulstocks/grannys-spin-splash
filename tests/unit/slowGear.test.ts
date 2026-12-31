import { beforeEach, describe, expect, it } from 'vitest';

import { GEARS, type GearSettings, GEAR_WATCH, MAX_GEAR, MIN_BOSS_HP, WARM_HOLD_MS } from '../../src/slowgear/gear.data';
import {
  GearWatch,
  clampGear,
  gearAt,
  gearBossHp,
  plateFrames,
  warmHoldMs,
} from '../../src/slowgear/gearRules';
import {
  gearCrawl,
  gearNow,
  gearPending,
  gearSafe,
  gearWanted,
  resetGear,
} from '../../src/slowgear/slowGear';

/** Feeds `seconds` of frames at `fps`; the last verdict that was not 'stay'. */
function run(w: GearWatch, fps: number, seconds: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < fps * seconds; i++) out.push(w.frame(1000 / fps, false));
  return out;
}

describe('the gear table', () => {
  it('only gets cheaper, and gear 0 is the plain game', () => {
    expect(GEARS[0]).toMatchObject({ renderScale: null, plateMul: 1, light: false, plain: false, bossHp: 1 });
    for (let i = 1; i < GEARS.length; i++) {
      const a = GEARS[i - 1] as GearSettings;
      const b = GEARS[i] as GearSettings;
      expect(b.plateMul).toBeGreaterThanOrEqual(a.plateMul);
      expect(b.bodyCap).toBeLessThanOrEqual(a.bodyCap);
      expect(b.bossHp).toBeLessThanOrEqual(a.bossHp);
      expect(b.renderScale ?? 9).toBeLessThanOrEqual(a.renderScale ?? 9);
    }
    expect(MAX_GEAR).toBe(GEARS.length - 1);
  });
  it('holds a level to the table', () => {
    expect(clampGear(-3)).toBe(0);
    expect(clampGear(99)).toBe(MAX_GEAR);
    expect(clampGear(NaN)).toBe(0);
    expect(gearAt(2)).toBe(GEARS[2]);
  });
  it('shortens a boss on a slow device, never under the floor, never raised', () => {
    expect(gearBossHp(20, 0)).toBe(20);
    expect(gearBossHp(20, 2)).toBe(14);
    expect(gearBossHp(5, MAX_GEAR)).toBe(MIN_BOSS_HP);
    expect(gearBossHp(2, MAX_GEAR)).toBe(2);
  });
  it('repaints the plate less often as the gears go down', () => {
    expect(plateFrames(5, 0)).toBe(5);
    expect(plateFrames(5, 2)).toBe(12);
    expect(plateFrames(1, 0)).toBe(1);
  });
  it('holds the warm-up for the first throw only on a weak device or in a gear', () => {
    expect(warmHoldMs(false, 0)).toBe(0);
    expect(warmHoldMs(true, 0)).toBe(WARM_HOLD_MS);
    expect(warmHoldMs(false, 1)).toBe(WARM_HOLD_MS);
  });
});

describe('the watch', () => {
  it('stays quiet for a good frame rate', () => {
    expect(run(new GearWatch(), 50, 10).every((v) => v === 'stay')).toBe(true);
  });
  it('asks for one gear down after 3 s under 20 fps, once the grace is over', () => {
    const w = new GearWatch();
    const grace = GEAR_WATCH.graceMs / 1000;
    expect(run(w, 12, grace + 2).every((v) => v === 'stay')).toBe(true);
    expect(run(w, 12, 2)).toContain('down');
  });
  it('is not fooled by one slow second', () => {
    const w = new GearWatch();
    run(w, 50, 4);
    expect(run(w, 12, 1).every((v) => v === 'stay')).toBe(true);
    expect(run(w, 50, 6).every((v) => v === 'stay')).toBe(true);
  });
  it('calls a long crawl a crawl', () => {
    const w = new GearWatch();
    expect(run(w, 4, 10)).toContain('crawl');
  });
  it('does not count held frames', () => {
    const w = new GearWatch();
    for (let i = 0; i < 400; i++) expect(w.frame(200, true)).toBe('stay');
  });
});

describe('the session gear', () => {
  beforeEach(() => resetGear());
  it('is kept until a safe moment, then taken one step', () => {
    expect(gearNow()).toBe(0);
    gearWanted();
    expect(gearPending()).toBe(true);
    expect(gearNow()).toBe(0);
    expect(gearSafe()).toBe(true);
    expect(gearNow()).toBe(1);
    expect(gearPending()).toBe(false);
    expect(gearSafe()).toBe(false);
  });
  it('steps down one at a time, never past the last, and a crawl steps at once', () => {
    for (let i = 0; i < 10; i++) gearCrawl();
    expect(gearNow()).toBe(MAX_GEAR);
    gearWanted();
    expect(gearPending()).toBe(false);
  });
});
