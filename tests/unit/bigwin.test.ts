import { describe, expect, it } from 'vitest';

import { bigWinLayout } from '../../src/scenes/carnival/reward/bigwin/bigwinLayout';
import {
  BIG_WIN,
  barPose,
  blasterPose,
  blasterWon,
  drawnMs,
  friendPose,
  goldShown,
  goldSteps,
  partMarks,
  winMarks,
} from '../../src/scenes/carnival/reward/bigwin/bigwinRules';
import { blowFreezeMs } from '../../src/scenes/carnival/BossDefeat';
import { DEFEAT, WON_FREEZE_MS, wonLook } from '../../src/scenes/carnival/bossDefeatRules';
import { MIDDLING, payoutPlan } from '../../src/scenes/carnival/payout/payoutRules';
import { rewardSeam } from '../../src/scenes/carnival/reward/rewardSeam';

const spot = (x: number, y: number, h: number) => ({ x, y, h });
const CAGE = spot(80, 90, 60);
const HERO = spot(400, 500, 300);
const PIP = spot(700, 700, 40);

describe('the Big Win’s beats', () => {
  it.each([
    [false, 1650, 2000, 2100, 2600],
    [true, 2050, 2400, 2700, 3000],
  ])('land every prize by the plan’s marks (first: %s)', (first, pip, stamp, done, end) => {
    const m = winMarks(first);
    expect(BIG_WIN.friendOutMs).toBeLessThanOrEqual(500);
    expect(BIG_WIN.blasterMs).toBeLessThanOrEqual(1100);
    expect(m.pipMs).toBeLessThanOrEqual(pip);
    expect(m.stampMs).toBeLessThanOrEqual(stamp);
    expect(m).toMatchObject({ doneMs: done, endMs: end });
    expect(BIG_WIN.blasterMs + BIG_WIN.nameMs).toBeLessThanOrEqual(m.stampMs);
  });

  it('jumps to the stamp at a press and runs on, never back', () => {
    const m = winMarks(false);
    expect(drawnMs(700, null, m)).toBe(700);
    expect(drawnMs(700, 700, m)).toBe(m.stampMs);
    expect(drawnMs(900, 700, m)).toBe(m.stampMs + 200);
    expect(drawnMs(2050, 2040, m)).toBe(2050);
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
  it('takes the friend from the cage to the middle to the pip', () => {
    const at = (t: number, first = false) => friendPose(t, first, CAGE, HERO, PIP);
    expect(at(BIG_WIN.burstMs - 1).on).toBe(false);
    expect(at(BIG_WIN.burstMs)).toMatchObject({ ...CAGE, on: true });
    expect(at(BIG_WIN.friendOutMs).x).toBe(HERO.x);
    const last = at(winMarks(false).pipMs - 0.01);
    expect(last.x).toBeCloseTo(PIP.x, 0);
    expect(last.h).toBeCloseTo(PIP.h, 0);
    expect(at(winMarks(false).pipMs).on).toBe(false);
    expect(at(winMarks(false).pipMs, true).x).toBe(HERO.x); // the first win holds
  });

  it('spins the blaster once in the air and brings it level into her hands', () => {
    const at = (t: number) => blasterPose(t, spot(500, 200, 200), spot(600, 300, 250), HERO);
    expect(at(BIG_WIN.blasterFlyMs).x).toBeCloseTo(600);
    expect(at(BIG_WIN.blasterFlyMs).rot).toBeCloseTo(Math.PI * 2);
    expect(at(BIG_WIN.blasterMs - 0.01).x).toBeCloseTo(HERO.x, 0);
    expect(at(BIG_WIN.blasterMs).on).toBe(false);
  });

  it('throws the bars outward, down and away', () => {
    expect(barPose(0, 6, 0, 100)).toMatchObject({ rot: -0, scale: 1, alpha: 1 });
    const [l, r] = [barPose(0, 6, 500, 100), barPose(5, 6, 500, 100)];
    expect(l.dx).toBeLessThan(0);
    expect(r.dx).toBeGreaterThan(0);
    expect(r.dy).toBeGreaterThan(0);
    expect(barPose(3, 6, 700, 100).alpha).toBe(0);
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
  });
});
