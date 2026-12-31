/** Banks what a hard pull is worth, the instant the wheel is let go: into the save and the round's own counter, so leaving mid-spin loses nothing. */

import type Phaser from 'phaser';

import { saveManager } from '../../../../systems/SaveManager';
import { view } from '../../../../utils/view';
import { currentWin } from '../../reward/rewardSeam';
import { bankedGold, bankGold } from '../../shop/bank';
import { LADDER } from '../../shop/launcherEconomy';
import { goalLauncher, goalPrice } from '../../shop/prizePrice';
import { winHost } from '../../win/winHost';
import { bonusFor } from './powerRules';

/** The purse before and after a pull let go at `charge`. Nothing is written for a spin that follows no win (the test wheel), or that pays nothing. */
export function payPull(scene: Phaser.Scene, charge: number): { from: number; to: number } {
  const from = bankedGold();
  // The blaster of the last win is owned by now, so this is the one after it; with every one owned, the last one's price still counts.
  const next = goalLauncher(saveManager.load().unlockedGuns) ?? LADDER[LADDER.length - 1];
  const bonus = next ? bonusFor(charge, goalPrice(next, view.portrait)) : 0;
  const to = from + bonus;
  if (bonus > 0 && currentWin()) {
    bankGold(to);
    // The next world starts from the round's counter, not from the save.
    const { state } = winHost(scene);
    if (state) state.gold = to;
  }
  return { from, to };
}
