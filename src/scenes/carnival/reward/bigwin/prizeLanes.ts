/** Builds the lanes the win's prizes are drawn in: the friend, the gold, the blaster and its price. */

import type Phaser from 'phaser';

import { fetchPrizeArt } from '../../prize/prizeArt';
import type { CarnivalFx } from '../../CarnivalFx';
import { winHost } from '../../win/winHost';
import type { RewardMode } from '../rewardRules';
import type { BigWinHost } from '../rewardSeam';
import { BlasterLane, FriendLane } from './BigWinLanes';
import type { BigWinLayout } from './bigwinLayout';
import type { BigWinPay } from './bigwinPay';
import type { Deal, WinMarks } from './bigwinRules';
import { GoldLane } from './GoldLane';
import { SpendLane } from './SpendLane';

/** How big the blaster is where he burst, at most. */
const FROM_PX = 260;

export interface PrizeLanes {
  readonly friend: FriendLane;
  readonly gold: GoldLane;
  readonly blaster: BlasterLane | null;
  readonly spend: SpendLane | null;
}

export function buildPrizeLanes(
  scene: Phaser.Scene,
  fx: CarnivalFx,
  a: {
    readonly host: BigWinHost;
    readonly pay: BigWinPay;
    readonly deal: Deal;
    readonly marks: WinMarks;
    readonly mode: RewardMode;
    readonly layout: BigWinLayout;
    readonly cage: { readonly x: number; readonly y: number; readonly h: number };
    readonly hands: () => { x: number; y: number };
  },
): PrizeLanes {
  const { host, pay, deal, marks, mode, layout } = a;
  const v = host.villain;
  const friend = new FriendLane(
    scene,
    fx,
    host.win.placeId,
    layout,
    a.cage,
    host.win.first,
    marks,
    pay,
  );
  const gold = new GoldLane(scene, fx, layout, pay, marks, v, mode.lite);
  if (!pay.offer) return { friend, gold, blaster: null, spend: null };
  fetchPrizeArt(scene, [pay.offer]);
  const spend = new SpendLane(scene, fx, layout, pay, marks, deal, mode.lite, mode.reduced);
  const from = { x: v.x, y: v.y, h: Math.min(v.size, FROM_PX) };
  const rigTop = (): number | null => winHost(scene).rigTop();
  const blaster = new BlasterLane(
    scene,
    fx,
    pay.offer,
    layout,
    from,
    marks,
    deal,
    spend.litMs,
    a.hands,
    rigTop,
  );
  return { friend, gold, blaster, spend };
}
