import { describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import { LEVEL_LATE, LEVEL_ONE } from '../../src/scenes/carnival/level/level.data';
import { levelBarLayout } from '../../src/scenes/carnival/level/levelLayout';
import { levelReached, resetLevelFunnel } from '../../src/scenes/carnival/level/levelFunnel';
import {
  barShare,
  casualXp,
  giftOf,
  levelOf,
  liftTier,
  mergedSpec,
  powerAt,
  quotaAt,
  stageOpen,
  xpFor,
} from '../../src/scenes/carnival/level/levelRules';
import {
  giveLevel,
  hostTier,
  levelNow,
  levelPower,
  resetLevel,
  setLevelState,
  shotSpec,
} from '../../src/scenes/carnival/level/levelState';
import { maxLinksFor, reachOf } from '../../src/scenes/carnival/chain/chainRules';
import { tierSpec } from '../../src/scenes/carnival/powerRules';
import { hudRects, heartsRect, type HudRect } from '../../src/scenes/carnival/hud/hudLayout';
import { viewSizeFor } from '../../src/utils/view';

/** The casual scripted player's level and bar `s` seconds in. */
const casual = (s: number): { level: number; share: number } => {
  const xp = casualXp(s);
  const level = levelOf(xp);
  return { level, share: barShare(level, xp) };
};

describe('the casual timeline', () => {
  it('reaches level 2 by 8 s, 3 by 18 s, 4 by 30 s, 6 by 75 s and 9 by 180 s', () => {
    expect(casual(8).level).toBeGreaterThanOrEqual(2);
    expect(casual(18).level).toBeGreaterThanOrEqual(3);
    expect(casual(30).level).toBeGreaterThanOrEqual(4);
    expect(casual(75).level).toBeGreaterThanOrEqual(6);
    expect(casual(180).level).toBeGreaterThanOrEqual(9);
  });
  it('does not race ahead: level 2 not before 5 s, level 11 not by 3 minutes', () => {
    expect(casual(5).level).toBe(1);
    expect(casual(180).level).toBeLessThanOrEqual(10);
  });
  it('has the bar at least 70% full through 175 to 185 s and 235 to 245 s', () => {
    for (const [a, b] of [
      [175, 185],
      [235, 245],
    ] as const) {
      for (let s = a; s <= b; s += 0.5) expect(casual(s).share).toBeGreaterThanOrEqual(0.7);
    }
  });
  it('asks more pops for each level than the last, past level 3', () => {
    for (let l = 3; l < 20; l++) expect(xpFor(l + 1) - xpFor(l)).toBeGreaterThan(0);
    expect(xpFor(12) - xpFor(11)).toBeGreaterThan(xpFor(3) - xpFor(2));
  });
});

describe('the power table', () => {
  it('stacks as the plan says', () => {
    expect(powerAt(1)).toEqual(LEVEL_ONE);
    expect(powerAt(2).size).toBe(1.3);
    expect(powerAt(3).reload).toBe(0.85);
    expect(powerAt(4).pierce).toBe(1);
    expect(powerAt(5)).toMatchObject({ size: 1.6, reachMul: 1.15 });
    expect(powerAt(6).reload).toBe(0.72);
    expect(powerAt(7).ricochet).toBe(true);
    expect(powerAt(8)).toMatchObject({ size: 1.9, capBonus: 1, ricochet: true, pierce: 1 });
    expect(giftOf(2)).toBe('size');
    expect(giftOf(7)).toBe('ricochet');
  });
  it('never falls back, and holds its caps', () => {
    for (let l = 2; l < 60; l++) {
      const a = powerAt(l - 1);
      const b = powerAt(l);
      expect(b.size).toBeGreaterThanOrEqual(a.size);
      expect(b.reload).toBeLessThanOrEqual(a.reload);
      expect(b.reachMul).toBeGreaterThanOrEqual(a.reachMul);
    }
    const top = powerAt(60);
    expect(top.size).toBeCloseTo(LEVEL_LATE.sizeMax);
    expect(top.reload).toBeCloseTo(LEVEL_LATE.reloadMin);
    expect(top.reachMul).toBeLessThanOrEqual(LEVEL_LATE.reachMax + 1e-9);
  });
  it('the chain lifts the floor only from a long chain or the lend', () => {
    expect(liftTier(0, 1)).toBe(0);
    expect(liftTier(0, 2)).toBe(2);
    expect(liftTier(3, 0)).toBe(3);
    const s = mergedSpec(powerAt(5), tierSpec(0));
    expect(s).toEqual({ size: 1.6, pierce: 1, ricochet: false, interval: 0.85 });
    expect(mergedSpec(powerAt(2), tierSpec(3)).size).toBe(tierSpec(3).size);
  });
  it('fills a fuller wall, capped', () => {
    expect(quotaAt(10, 1)).toBe(10);
    expect(quotaAt(10, 6)).toBe(13);
    expect(quotaAt(10, 40)).toBe(16);
  });
});

describe('the session state', () => {
  it('gives the level power to the shot, the chain and the reload', () => {
    resetLevel();
    expect(levelNow()).toBe(1);
    expect(shotSpec(0)).toEqual({ ...tierSpec(0), interval: 1 });
    const reach1 = reachOf(100, false);
    const cap1 = maxLinksFor(false);
    setLevelState(500, 8);
    expect(levelPower().ricochet).toBe(true);
    expect(shotSpec(0).size).toBe(1.9);
    expect(reachOf(100, false)).toBeCloseTo(reach1 * 1.15);
    expect(maxLinksFor(false)).toBe(cap1 + 1);
    expect(giveLevel()).toBe(9);
    resetLevel();
  });
  it('under LEVEL the time tier no longer lifts the stream (the level owns it)', () => {
    expect(hostTier(0, 0, 60_000)).toBe(0);
    expect(hostTier(0, 10, 0)).toBe(2);
    expect(hostTier(3, 0, 0)).toBe(3);
  });
});

describe('the moment', () => {
  const open = { play: true, boss: false, card: false, coldOpen: false, cage: false, win: false };
  it('plays only on an open stage', () => {
    expect(stageOpen(open)).toBe(true);
    for (const k of ['boss', 'card', 'coldOpen', 'cage', 'win'] as const)
      expect(stageOpen({ ...open, [k]: true })).toBe(false);
    expect(stageOpen({ ...open, play: false })).toBe(false);
  });
  it('reports lvl/3, lvl/6 and lvl/9 once each', () => {
    resetLevelFunnel();
    measure.mockClear();
    for (let l = 1; l <= 12; l++) levelReached(l);
    levelReached(9);
    expect(measure.mock.calls.map((c) => c.join('/'))).toEqual([
      'lvl/3/start',
      'lvl/6/start',
      'lvl/9/start',
    ]);
  });
});

const overlap = (a: HudRect, b: HudRect): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('the bar on screen', () => {
  for (const [w, h] of [
    [414, 896],
    [390, 844],
    [360, 640],
    [1280, 720],
    [640, 360],
    [820, 1180],
  ] as const) {
    it(`sits clear of the HUD at ${w}x${h}`, () => {
      const s = viewSizeFor(w, h, true);
      const v = {
        left: (1280 - s.width) / 2,
        right: (1280 + s.width) / 2,
        top: (720 - s.height) / 2,
        portrait: s.portrait,
      };
      for (const slots of [3, 4]) {
        const bar = levelBarLayout(v, slots);
        expect(bar.rect.w).toBeGreaterThan(150);
        expect(bar.fillW).toBeGreaterThan(50);
        expect(overlap(bar.rect, heartsRect(v, slots))).toBe(false);
        for (const r of hudRects(v, slots)) {
          if (r.name === 'hearts') continue;
          expect(overlap(bar.rect, r.rect), `${r.name} at ${w}x${h}`).toBe(false);
        }
      }
    });
  }
});
