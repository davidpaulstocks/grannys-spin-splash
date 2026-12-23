/** The launcher shop's pure rules (unit-tested): where the bar sits, how full it is, where coins land, when a full bar is spent. */

import { launcherLayout, type LauncherLayout } from '../hud/hudLayout';
import { BAR, BUY } from './shop.data';

/** Where the next launcher's picture and its bar are drawn, logical px. */
export type BarLayout = LauncherLayout;

/**
 * Under the hearts at the view's top right (`hud/hudLayout.ts`). Upright the boss's bar takes this
 * place while a villain is out, and the launcher steps aside (`LauncherShop`).
 */
export function barLayout(v: {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly portrait: boolean;
}): BarLayout {
  return launcherLayout(v);
}

/** 0 to 1: how far `gold` is toward `price` (a launcher with no price is a full bar). */
export function barShare(gold: number, price: number): number {
  if (!(price > 0)) return 1;
  return Math.min(1, Math.max(0, gold / price));
}

/**
 * The share of the gold fill's picture shown for `share` of the price: the picture's gold starts
 * `inset` in from its edge, so the share is laid across the gold itself, and anything above nothing
 * shows at least `BAR.minFill` (a small first gain used to fall inside the transparent margin, so the
 * bar looked empty for the first few hundred coins).
 */
export function fillCrop(share: number, inset: number): number {
  const s = Math.min(1, Math.max(0, share));
  if (s <= 0) return 0;
  return Math.min(1, inset + Math.max(s, BAR.minFill) * (1 - 2 * inset));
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
  /** Since the last purchase, ms (none yet: a large number). */
  readonly sinceBuyMs?: number;
}

/**
 * Whether a full bar is spent now: never while something has the stage or within `BUY.minGapMs` of the
 * last purchase (the reveal needs room), else once a chain has ended (or after a short wait).
 */
export function buyDue(a: BuyAsk): boolean {
  if (!a.full || a.busy) return false;
  if ((a.sinceBuyMs ?? Infinity) < BUY.minGapMs) return false;
  return a.sinceSplashMs >= BUY.quietMs || a.sinceFullMs >= BUY.waitMaxMs;
}
