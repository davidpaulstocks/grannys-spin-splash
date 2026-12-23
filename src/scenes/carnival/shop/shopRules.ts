/** The launcher shop's pure rules (unit-tested): where the bar sits, how full it is, where coins land, when a full bar is spent. */

import { bossBarLayout } from '../bossBarRules';
import { BAR, BUY } from './shop.data';

/** Where the next launcher's picture and its bar are drawn, logical px. */
export interface BarLayout {
  readonly ringX: number;
  readonly ringY: number;
  readonly ringR: number;
  readonly barLeft: number;
  readonly barW: number;
  readonly barH: number;
  readonly barY: number;
}

/**
 * The layout under the hearts at the view's top right (`portrait` for an upright phone). Where the
 * boss's bar would reach under it (an upright phone: the boss bar is nearly as wide as the view), it
 * sits below the boss bar instead, so the two never cross (and while a boss is out there it steps
 * aside altogether: `LauncherShop`).
 */
export function barLayout(v: {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly portrait: boolean;
}): BarLayout {
  const k = v.portrait ? 'portrait' : 'landscape';
  const ringR = BAR.ringR[k];
  const ringX = v.right - BAR.rightPx - ringR;
  const barW = BAR.barW[k];
  const barLeft = ringX - ringR - BAR.gapPx - barW;
  const boss = bossBarLayout(v.left, v.right, v.top);
  const under = boss.cx + boss.width / 2 + BAR.bossGapPx > barLeft;
  const top = under
    ? boss.rimBottom + BAR.bossGapPx
    : v.top + BAR.heartsBottom[k] + BAR.belowHeartsPx;
  const ringY = top + ringR;
  return { ringX, ringY, ringR, barLeft, barW, barH: BAR.barH, barY: ringY };
}

/** 0 to 1: how far `gold` is toward `price` (a launcher with no price is a full bar). */
export function barShare(gold: number, price: number): number {
  if (!(price > 0)) return 1;
  return Math.min(1, Math.max(0, gold / price));
}

/** Whether the launcher is shown in its colours (else a dark shape): only when the bar is nearly full. */
export function showsColour(share: number): boolean {
  return share >= BAR.silhouetteUntil;
}

/** Where a coin lands: at the bar's gold edge (a coin into an empty bar lands at its start). */
export function coinPoint(l: BarLayout, share: number): { x: number; y: number } {
  return { x: l.barLeft + l.barW * Math.min(1, Math.max(0.04, share)), y: l.barY };
}

/** What the moment of a purchase waits for. */
export interface BuyAsk {
  readonly full: boolean;
  /** Something has the stage (a villain's warning or entrance, the cage's climax, a show, a knock-out, the end of a world). */
  readonly busy: boolean;
  /** How long the bar has been full, and since the last splash, ms. */
  readonly sinceFullMs: number;
  readonly sinceSplashMs: number;
}

/** Whether a full bar is spent now: never while something has the stage, else once a chain has ended (or after a short wait). */
export function buyDue(a: BuyAsk): boolean {
  if (!a.full || a.busy) return false;
  return a.sinceSplashMs >= BUY.quietMs || a.sinceFullMs >= BUY.waitMaxMs;
}
