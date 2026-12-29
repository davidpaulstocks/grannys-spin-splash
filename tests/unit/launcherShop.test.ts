import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { forceOnebar } from '../../src/scenes/carnival/goalbar/onebarActive';

import { BUY } from '../../src/scenes/carnival/shop/shop.data';
import { barLayout, barShare, buyDue, coinPoint } from '../../src/scenes/carnival/shop/shopRules';
import { colourShare } from '../../src/scenes/carnival/shop/milestoneRules';
import {
  callDue,
  fillOverall,
  riseTo,
  lockShare,
  sparkLock,
  sparkPoint,
} from '../../src/scenes/carnival/goal/goalRules';
import { CALL } from '../../src/scenes/carnival/goal/goal.data';
import { LOCK_THRESHOLDS } from '../../src/scenes/carnival/arc.data';
import { bossBarLayout } from '../../src/scenes/carnival/bossBarRules';
import { HUD } from '../../src/scenes/carnival/hud/hud.data';
import { launcherStepsAsideForBoss } from '../../src/scenes/carnival/hud/hudLayout';

/** The hearts' row (`hud/hud.data.ts`): its bottom edge under the view's top. */
const HEARTS_BOTTOM = {
  landscape: HUD.topPx.landscape + HUD.hearts.sizePx.landscape,
  portrait: HUD.topPx.portrait + HUD.hearts.sizePx.portrait,
};

// These pin the second bar's layout (the gold bar under the hearts): the one bar is off for them.
beforeAll(() => forceOnebar(false));
afterAll(() => forceOnebar(null));

describe('the next launcher bar', () => {
  it('sits under the hearts at the top right, clear of the bottom 40%, in both shapes of screen', () => {
    const wide = barLayout({ left: 0, right: 1280, top: 0, portrait: false });
    expect(wide.ringY - wide.ringR).toBeGreaterThan(HEARTS_BOTTOM.landscape);
    expect(wide.ringX + wide.ringR).toBeLessThanOrEqual(1280 - HUD.sidePx + 0.5);
    expect(wide.ringY + wide.ringR).toBeLessThan(720 * 0.6);
    expect(wide.barLeft).toBeGreaterThan(1280 / 2);
    const tall = barLayout({ left: 0, right: 720, top: 0, portrait: true });
    expect(tall.ringY - tall.ringR).toBeGreaterThan(HEARTS_BOTTOM.portrait);
    expect(tall.ringY + tall.ringR).toBeLessThan(1280 * 0.6);
    expect(tall.barLeft).toBeGreaterThan(720 / 3);
  });

  it('never crosses the boss bar: sideways it sits beside it, upright the bar stands under it', () => {
    for (const v of [
      { left: 0, right: 1280, top: 0, portrait: false },
      { left: -140, right: 1420, top: 0, portrait: false },
      { left: 0, right: 720, top: 0, portrait: true },
      { left: -160, right: 880, top: 0, portrait: true },
    ]) {
      const l = barLayout(v);
      const boss = bossBarLayout(v.left, v.right, v.top, v.portrait);
      const beside = boss.cx + boss.width / 2 < l.barLeft;
      // With the live boss entrance (2026-12-26) the bar stands under the launcher instead.
      const below = boss.nameTop > l.ringY + l.ringR;
      expect(beside || below || launcherStepsAsideForBoss(v)).toBe(true);
    }
  });

  it('fills with the gold held toward the price, and a free launcher is a full bar', () => {
    expect(barShare(0, 100)).toBe(0);
    expect(barShare(50, 100)).toBe(0.5);
    expect(barShare(300, 100)).toBe(1);
    expect(barShare(10, 0)).toBe(1);
  });

  it('colours the launcher in from the bottom with the gold, not all at once', () => {
    expect(colourShare(0)).toBe(0);
    expect(colourShare(0.2)).toBeCloseTo(0.2);
    expect(colourShare(1.4)).toBe(1);
    expect(colourShare(-1)).toBe(0);
  });

  it('lands each coin at the gold edge of the bar', () => {
    const l = barLayout({ left: 0, right: 1280, top: 0, portrait: false });
    expect(coinPoint(l, 0.5).x).toBeCloseTo(l.barLeft + l.barW / 2);
    expect(coinPoint(l, 0).x).toBeGreaterThan(l.barLeft);
    expect(coinPoint(l, 1).y).toBe(l.barY);
  });

  it('spends a full bar at a quiet moment, never while something has the stage', () => {
    const base = { full: true, busy: false, sinceFullMs: 0, sinceSplashMs: 0 };
    expect(buyDue({ ...base, full: false, sinceSplashMs: 9e9 })).toBe(false);
    expect(buyDue({ ...base, busy: true, sinceSplashMs: 9e9, sinceFullMs: 9e9 })).toBe(false);
    expect(buyDue(base)).toBe(false);
    expect(buyDue({ ...base, sinceSplashMs: BUY.quietMs })).toBe(true);
    expect(buyDue({ ...base, sinceFullMs: BUY.waitMaxMs })).toBe(true);
    // Never within the reveal's gap of the last purchase.
    const quiet = { ...base, sinceSplashMs: 9e9 };
    expect(buyDue({ ...quiet, sinceBuyMs: BUY.minGapMs - 1 })).toBe(false);
    expect(buyDue({ ...quiet, sinceBuyMs: BUY.minGapMs })).toBe(true);
  });
});

describe('why you fight: the cage cues', () => {
  it('sends the sparks to the first padlock still on the cage (it keeps its gold until it pops), never in the climax', () => {
    expect(sparkLock(0, false)).toBe(0);
    expect(sparkLock(1, false)).toBe(1);
    expect(sparkLock(2, true)).toBeNull();
    expect(sparkLock(3, false)).toBeNull();
  });

  it('fills a milestone from the one before it, and the one big padlock fills in three steps', () => {
    const [t0 = 12, t1 = 30] = LOCK_THRESHOLDS;
    expect(lockShare(0, 0, 0)).toBe(0);
    expect(lockShare(0, t0 / 2, 0)).toBeCloseTo(0.5);
    expect(lockShare(1, t0, 0)).toBe(0);
    expect(lockShare(1, t1, 0)).toBe(1);
    expect(lockShare(0, t0, 1)).toBeLessThan(1);
    expect(fillOverall(0, 0)).toBe(0);
    expect(fillOverall(1, 0)).toBeCloseTo(1 / 3);
    expect(fillOverall(2, 0.5)).toBeCloseTo(2.5 / 3);
    expect(fillOverall(3, 0)).toBe(1);
    expect(fillOverall(0, -1)).toBe(0);
    expect(riseTo(0.2, 0.9, 1, 100)).toBeCloseTo(0.3);
    expect(riseTo(0.2, 0.25, 1, 1000)).toBe(0.25);
    expect(riseTo(0.8, 0.5, 1, 10)).toBe(0.5);
  });

  it('calls for help on its cue, not while something has the stage, and not twice in a row', () => {
    expect(callDue({ cue: true, busy: false, sinceLastMs: CALL.minGapMs })).toBe(true);
    expect(callDue({ cue: true, busy: true, sinceLastMs: 9e9 })).toBe(false);
    expect(callDue({ cue: false, busy: false, sinceLastMs: 9e9 })).toBe(false);
    expect(callDue({ cue: true, busy: false, sinceLastMs: CALL.minGapMs - 1 })).toBe(false);
  });

  it('flies a spark in an arc that ends on the padlock', () => {
    const a = { x: 600, y: 400 };
    const b = { x: 190, y: 120 };
    expect(sparkPoint(a, b, 0, 70)).toEqual(a);
    const end = sparkPoint(a, b, 1, 70);
    expect(end.x).toBeCloseTo(b.x);
    expect(end.y).toBeCloseTo(b.y);
    const mid = sparkPoint(a, b, 0.5, 70);
    expect(mid.y).toBeLessThan((a.y + b.y) / 2);
  });
});
