import { describe, expect, it } from 'vitest';

import { bigWinLayout } from '../../src/scenes/carnival/reward/bigwin/bigwinLayout';
import {
  BIG_WIN,
  blasterPose,
  blasterWon,
  bankShown,
  drawnMs,
  goldShown,
  goldSteps,
  litAt,
  partMarks,
  pressCounts,
  pressTo,
  winMarks,
  type Deal,
} from '../../src/scenes/carnival/reward/bigwin/bigwinRules';
import { coinSpot } from '../../src/scenes/carnival/reward/bigwin/spendRules';
import { blowFreezeMs } from '../../src/scenes/carnival/BossDefeat';
import { DEFEAT, WON_FREEZE_MS, wonLook } from '../../src/scenes/carnival/bossDefeatRules';
import { MIDDLING, payoutPlan } from '../../src/scenes/carnival/payout/payoutRules';
import { PRESS } from '../../src/scenes/carnival/reward/reward.data';
import { rewardSeam } from '../../src/scenes/carnival/reward/rewardSeam';

const spot = (x: number, y: number, h: number) => ({ x, y, h });
const HERO = spot(400, 500, 300);

const DEALS: readonly Deal[] = ['buy', 'save', 'none'];

describe('the Big Win’s beats', () => {
  it.each([
    [false, 5320, 5680],
    [true, 5720, 6130],
  ])('buys, drains and lands the blaster before the wheel (first: %s)', (first, done, end) => {
    const m = winMarks(first);
    expect(m).toMatchObject({ doneMs: done, endMs: end });
    expect(m.spendMs - PRESS.winGuardMs).toBeGreaterThanOrEqual(3000); // time to press it
    expect(m.drainedMs - m.spendMs).toBeGreaterThanOrEqual(350); // time to see it go
    expect(m.landMs).toBeGreaterThanOrEqual(m.drainedMs);
    expect(m.landMs).toBeLessThan(m.doneMs);
    expect(m.pipMs).toBeLessThan(m.spendMs);
  });

  it('is shorter when nothing is bought, and never waits', () => {
    for (const first of [false, true])
      for (const deal of DEALS) {
        const m = winMarks(first, deal);
        expect(m.doneMs).toBeLessThanOrEqual(winMarks(first).doneMs);
        expect(m.landMs).toBeLessThanOrEqual(m.doneMs);
      }
  });

  it('a press is the BUY button, the next lands everything, a third does nothing', () => {
    const m = winMarks(false);
    expect(pressTo(400, m, 'buy')).toBe(m.spendMs);
    expect(pressTo(m.stampMs + 50, m, 'buy')).toBe(m.spendMs);
    expect(pressTo(m.spendMs + 50, m, 'buy')).toBe(m.landMs);
    expect(pressTo(m.landMs, m, 'buy')).toBeNull();
    const s = winMarks(false, 'save');
    expect(pressTo(400, s, 'save')).toBe(s.landMs);
  });

  it('hears the first tap once the button is up, and none before: a drumming of fingers neither buys nor cuts the pour', () => {
    expect(PRESS.winGuardMs).toBe(BIG_WIN.buttonMs);
    for (const first of [false, true]) {
      const m = winMarks(first);
      expect(pressCounts(BIG_WIN.buttonMs - 1, Infinity, m)).toBe(false);
      expect(pressCounts(BIG_WIN.buttonMs, Infinity, m)).toBe(true);
      // Tapping five times a second through the explosion: not bought as the button pops up, and heard a second later.
      expect(pressCounts(BIG_WIN.buttonMs + 60, 200, m)).toBe(false);
      expect(pressCounts(PRESS.drumUntilMs, 200, m)).toBe(true);
      // A double tap on BUY still shows the money go.
      expect(pressCounts(m.spendMs + 150, 150, m)).toBe(false);
      expect(pressCounts(m.spendMs + 400, 400, m)).toBe(true);
    }
  });

  it('runs on from where a press puts it, never back', () => {
    expect(drawnMs(700, null)).toBe(700);
    expect(drawnMs(700, { at: 700, to: 2180 })).toBe(2180);
    expect(drawnMs(900, { at: 700, to: 2180 })).toBe(2380);
    expect(drawnMs(3000, { at: 2990, to: 2700 })).toBe(3000);
  });

  it('bursts him as the hit-stop ends, and only then', () => {
    expect(BIG_WIN.burstMs).toBe(WON_FREEZE_MS);
    expect(wonLook(WON_FREEZE_MS - 1).alpha).toBe(1);
    expect(wonLook(WON_FREEZE_MS).alpha).toBe(0);
    expect(blowFreezeMs()).toBe(DEFEAT.freezeMs);
    rewardSeam.bigWin = () => true;
    expect(blowFreezeMs()).toBe(WON_FREEZE_MS);
    rewardSeam.bigWin = null;
  });
});

describe('the prizes’ paths', () => {
  it('hangs the blaster for sale, level, until it is paid for, then brings it to her hands', () => {
    const m = winMarks(false);
    const at = (t: number) => blasterPose(t, m, spot(500, 200, 200), spot(600, 300, 250), HERO);
    for (const t of [BIG_WIN.hangMs, m.stampMs, m.spendMs, m.flyMs]) {
      expect(at(t).x).toBeCloseTo(600);
      expect(at(t).rot).toBeCloseTo(Math.PI * 2);
    }
    expect(at(m.landMs - 0.01).x).toBeCloseTo(HERO.x, 0);
    expect(at(m.landMs).on).toBe(false);
  });

  it('streams the coins in, the last landing as the pour ends', () => {
    const f = { x: 0, y: 0 };
    const to = { x: 100, y: 300 };
    expect(coinSpot(0, 0, 16, 400, f, to)).toMatchObject({ on: true, landed: false });
    expect(coinSpot(0, 15, 16, 400, f, to).on).toBe(false);
    for (let i = 0; i < 16; i++)
      expect(coinSpot(400, i, 16, 400, f, to)).toMatchObject({ on: false, landed: true });
  });
});

describe('the gold', () => {
  const plan = payoutPlan(2000, MIDDLING);

  it('counts from nothing to the whole of it by the stamp, never down', () => {
    let last = 0;
    for (let t = 0; t <= winMarks(false).stampMs; t += 20) {
      const v = goldShown(t, plan, 300);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
    expect(goldShown(BIG_WIN.goldFromMs, plan, 300)).toBe(0);
    expect(last).toBe(plan.total + 300);
    expect(goldSteps(winMarks(false).stampMs, plan)).toBeGreaterThan(partMarks(plan).length);
  });

  it('climbs to the whole bank, stands there while the button waits, then drains by the price', () => {
    const m = winMarks(false);
    const pay = { start: 500, end: 500 + plan.total + 300, left: 700 + plan.total - 2000 };
    let last = pay.start;
    for (let t = 0; t <= m.endMs; t += 20) {
      const v = bankShown(t, m, pay, goldShown(t, plan, 300));
      if (t <= m.spendMs) expect(v).toBeGreaterThanOrEqual(last);
      else expect(v).toBeLessThanOrEqual(last);
      if (t >= m.stampMs && t <= m.spendMs) expect(v).toBe(pay.end);
      last = v;
    }
    expect(last).toBe(pay.left);
    const save = winMarks(false, 'save');
    expect(bankShown(save.endMs, save, { ...pay, left: pay.end }, 0)).toBe(pay.end);
  });

  it('lights the blaster as the counter crosses its price, on screen and by the stamp', () => {
    const whole = plan.total + 300;
    const at = litAt(0, whole * 0.6, plan, 300);
    expect(goldShown(at, plan, 300)).toBeGreaterThanOrEqual(whole * 0.6);
    expect(at).toBeGreaterThan(BIG_WIN.goldFromMs);
    expect(at).toBeLessThan(BIG_WIN.stampMs);
    expect(litAt(99999, 10, plan, 300)).toBe(BIG_WIN.hangMs);
    expect(litAt(0, whole, plan, 300)).toBeLessThanOrEqual(BIG_WIN.stampMs);
  });

  it('gives the villain’s blaster, else the shop’s next, else none', () => {
    expect(blasterWon('c', ['a'], 'b')).toBe('c');
    expect(blasterWon('a', ['a'], 'b')).toBe('b');
    expect(blasterWon(null, ['a'], 'b')).toBe('b');
    expect(blasterWon(null, ['a'], null)).toBeNull();
  });
});

describe('the layout', () => {
  it.each([
    { left: 0, top: 0, width: 1280, height: 720, portrait: false },
    { left: -140, top: 0, width: 1560, height: 720, portrait: false },
    { left: 280, top: -419, width: 720, height: 1558, portrait: true },
    { left: 120, top: -280, width: 1040, height: 1280, portrait: true },
  ])('keeps the three prizes apart and on the stage ($width x $height)', (v) => {
    const l = bigWinLayout(v, null);
    expect(l.hero.y - l.hero.h / 2).toBeGreaterThan(l.iconsY);
    expect(l.hero.y + l.hero.h / 2).toBeLessThan(v.top + v.height - 180);
    expect(l.hero.x + l.hero.h * 0.4).toBeLessThan(l.hang.x + 40);
    expect(l.hang.x + l.hang.h / 2).toBeLessThanOrEqual(v.left + v.width + 80);
    expect(l.gold.y).toBeGreaterThan(v.top + 90);
    // The BUY button: a big target, whole on the stage, under the blaster and clear of the launcher's name.
    expect(l.buy.h).toBeGreaterThanOrEqual(96);
    expect(l.buy.x + l.buy.w / 2).toBeLessThanOrEqual(v.left + v.width);
    expect(l.buy.y - l.buy.h / 2).toBeGreaterThan(l.hang.y);
    expect(l.buy.y + l.buy.h / 2).toBeLessThan(v.top + v.height - 100);
  });
});
