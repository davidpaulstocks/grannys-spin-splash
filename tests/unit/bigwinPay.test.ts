import { beforeEach, describe, expect, it, vi } from 'vitest';

import { payBigWin, locksOwed } from '../../src/scenes/carnival/reward/bigwin/bigwinPay';
import { bigWinLinks } from '../../src/scenes/carnival/reward/bigwin/bigwinLinks';
import { hoardSeam } from '../../src/scenes/carnival/progress/hoard/hoardSeam';
import { rewardSeam } from '../../src/scenes/carnival/reward/rewardSeam';
import { LADDER, padlockGold } from '../../src/scenes/carnival/shop/launcherEconomy';
import { PURSE } from '../../src/scenes/carnival/shop/purse.curve.data';
import { prizePrice } from '../../src/scenes/carnival/shop/prizePrice';
import type { ScenePieces } from '../../src/scenes/carnival/sceneHosts';
import { saveManager } from '../../src/systems/SaveManager';

vi.mock('phaser', () => {
  // Stands in for every class and constant the scene's modules read as they load.
  const any: object = new Proxy(vi.fn(), {
    get: (_t, k) => (k === 'prototype' ? {} : k === Symbol.toPrimitive ? () => 0 : any),
  });
  return { default: any };
});

const START = 1000;

function world(broken: number): { p: ScenePieces; state: { gold: number; roundGold: number } } {
  const state = { gold: START, roundGold: 0, coinMul: 1, ownShots: 9 };
  return { p: { state, arc: () => ({ broken }) } as unknown as ScenePieces, state };
}

describe('what a Big Win pays, over the save', () => {
  beforeEach(() => {
    saveManager.save({ ...saveManager.load(), unlockedGuns: [LADDER[0] ?? ''], carnivalFreed: {} });
    hoardSeam.paid = null;
    bigWinLinks.stats = null;
    rewardSeam.worldPrize = null;
  });

  const next = LADDER[1] ?? null;
  const cost = prizePrice(next ?? '');
  const lock = padlockGold({
    next,
    gold: Infinity,
    world: 0,
    portrait: false,
    mul: 1,
    ownShots: 9,
    chest: false,
  });
  /** A world with nothing in the bank, after the first win: what it pays is plain to see. */
  const later = (broken = 0): ScenePieces => {
    saveManager.save({ ...saveManager.load(), carnivalFreed: { garden: 3 } });
    const w = world(broken);
    w.state.gold = 0;
    return w.p;
  };

  it('is a share of the price of the blaster he holds, and the bank and the save agree', () => {
    const pay = payBigWin(later(), 'kitchen');
    expect(pay.end - pay.start).toBe(pay.plan.total + pay.extra);
    expect(pay.end / cost).toBeCloseTo(PURSE.villainPot, 1);
    expect(saveManager.load().carnivalGold).toBe(Math.floor(pay.left));
    expect(pay.left).toBe(pay.end - (pay.blaster ? pay.price : 0));
  });

  it('pays less where padlocks have paid already', () => {
    const whole = payBigWin(later(0), 'kitchen').end;
    expect(payBigWin(later(3), 'kitchen').end).toBeLessThan(whole / 2);
  });

  it('pays more in a golden world, bent as any gold over the price is', () => {
    const plain = payBigWin(later(), 'kitchen');
    const save = saveManager.load();
    saveManager.save({ ...save, wheelGoldWorld: 'kitchen', unlockedGuns: [LADDER[0] ?? ''] });
    const gold = payBigWin(later(), 'kitchen');
    saveManager.save(save);
    expect(gold.end).toBeGreaterThan(plain.end * 1.5);
    expect(gold.left).toBeLessThan(cost * PURSE.surplusMax);
  });

  it('takes off what the hoard’s links paid in the fight', () => {
    const whole = payBigWin(later(), 'kitchen').end;
    hoardSeam.paid = () => 200;
    expect(whole - payBigWin(later(), 'kitchen').end).toBeCloseTo(200, -1);
  });

  it('puts the friend home, the place freed and the blaster in her hands at once', () => {
    const pay = payBigWin(world(3).p, 'garden');
    const save = saveManager.load();
    expect(pay).toMatchObject({ blaster: next, before: 0, after: 1 });
    expect(save.unlockedGuns).toContain(next);
    expect(save.selectedGunId).toBe(next);
    expect(save.showStars['garden']).toBe(3);
  });

  it('gives the villain’s own blaster when he holds one', () => {
    rewardSeam.worldPrize = () => LADDER[3] ?? null;
    expect(payBigWin(world(3).p, 'garden').blaster).toBe(LADDER[3]);
    rewardSeam.worldPrize = null;
  });

  it('charges the prize’s price once, out of the bank with the win in it', () => {
    const id = LADDER[3] ?? '';
    rewardSeam.worldPrize = () => id;
    const w = world(3);
    w.state.gold = 5000;
    const pay = payBigWin(w.p, 'garden');
    expect(pay.price).toBe(prizePrice(id));
    expect(pay.price).toBeGreaterThan(0);
    expect(pay.left).toBe(pay.end - pay.price);
    expect(saveManager.load().carnivalGold).toBe(Math.floor(pay.left));
  });

  it('lets a first-ever win always buy, whatever is in the bank', () => {
    const id = LADDER[3] ?? '';
    rewardSeam.worldPrize = () => id;
    const w = world(3);
    w.state.gold = 0;
    const pay = payBigWin(w.p, 'garden');
    expect(pay).toMatchObject({ blaster: id, price: prizePrice(id) });
    expect(pay.left).toBeGreaterThanOrEqual(0);
    expect(pay.left).toBeLessThan(prizePrice(id) * 0.1);
    expect(saveManager.load().selectedGunId).toBe(id);
  });

  it('keeps every coin when a later win is short, and buys nothing', () => {
    const id = LADDER[6] ?? '';
    rewardSeam.worldPrize = () => id;
    saveManager.save({ ...saveManager.load(), carnivalFreed: { garden: 3 } });
    const w = world(3);
    w.state.gold = 0;
    const pay = payBigWin(w.p, 'kitchen');
    expect(pay).toMatchObject({ offer: id, blaster: null, price: prizePrice(id) });
    expect(pay.left).toBe(pay.end);
    expect(saveManager.load().carnivalGold).toBe(Math.floor(pay.end));
    expect(saveManager.load().unlockedGuns).not.toContain(id);
  });

  it('pays with no blaster once the ladder is finished', () => {
    saveManager.save({ ...saveManager.load(), unlockedGuns: [...LADDER] });
    const pay = payBigWin(world(0).p, 'garden');
    expect(pay).toMatchObject({ blaster: null, extra: 0 });
    expect(pay.plan.total).toBe(0);
  });

  it('counts no padlock past the third', () => {
    const a = { next, world: 0, portrait: false, mul: 1, ownShots: 9 };
    expect(locksOwed({ ...a, broken: 3 })).toBe(0);
    expect(locksOwed({ ...a, broken: 2 })).toBe(lock);
  });
});
