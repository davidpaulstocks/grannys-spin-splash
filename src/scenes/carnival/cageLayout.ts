/** Where the caged creature stands (pure, unit-tested): the goal in the HUD's top-left corner, and a mid-sky spot for the climax. */

import { TOP_STRIP_PX } from './carnival.data';
import { FINALE_CLEAR } from './finale/finale.data';
import { HUD } from './hud/hud.data';
import { hudSize } from './hud/hudSize';

export interface CageSpot {
  readonly x: number;
  readonly y: number;
  readonly h: number;
}

export interface CageFrame {
  readonly left: number;
  readonly centreX: number;
  readonly top: number;
  readonly bottom: number;
  readonly portrait: boolean;
}

/** Corner cage height (px): the HUD's goal, as big as its corner comfortably holds (`hud/hud.data.ts`). */
export const HOME_H = HUD.cage.h;
/** The climax cage is this much bigger than the corner cage (and only that: a comfortable shooting size). */
export const FINAL_SCALE = 1.6;

/** The climax cage's scale against the corner cage: bigger upright when the finale is made clear (`FINALE_CLEAR`). */
export function finalScale(portrait: boolean): number {
  const k = portrait ? 'portrait' : 'landscape';
  // The climax cage is as big as ever however small the corner one is (the lean HUD).
  const grow = HOME_H[k] / hudSize().cage.h[k];
  return (FINALE_CLEAR.on ? FINALE_CLEAR.scale[k] : FINAL_SCALE) * grow;
}
/** While a padlock is lit the cage swells a little (the old 1.6 made it the biggest thing on the stage). */
export const LIT_SCALE = 1.22;
const TOP_GAP_PX = 30;
/** The climax cage's centre sits this share of the field below its top, so a lane of sky lies between it and the blaster. */
const FINAL_TOP_SHARE = 0;

/**
 * The corner the cage waits in: top-left, in the middle of the HUD's cage column, its top (even swollen
 * while a padlock is lit) under the pause button in the corner (`HUD.cage.dropPx`). `f.top` is the field's top, `TOP_STRIP_PX` under the view's.
 */
export function homeSpot(f: CageFrame): CageSpot {
  const k = f.portrait ? 'portrait' : 'landscape';
  const H = hudSize();
  const h = H.cage.h[k];
  const viewTop = f.top - TOP_STRIP_PX;
  return {
    x: f.left + H.cage.leftPx[k] + H.cage.columnPx / 2,
    y: viewTop + H.topPx[k] + H.cage.dropPx[k] + (h * LIT_SCALE) / 2,
    h,
  };
}

/** The climax spot: upper-middle, never lower than the middle of the field. */
export function finalSpot(f: CageFrame): CageSpot {
  const home = homeSpot(f);
  const h = home.h * finalScale(f.portrait);
  const share = FINALE_CLEAR.on && f.portrait ? FINALE_CLEAR.portraitTopShare : FINAL_TOP_SHARE;
  const y = f.top + TOP_GAP_PX + (f.bottom - f.top) * share + h / 2;
  return { x: f.centreX, y, h };
}

/** The cage's lowest edge at the climax, for the clear-lane check. */
export function finalBottom(f: CageFrame): number {
  const s = finalSpot(f);
  return s.y + s.h / 2;
}

/** Eased 0..1 focus: how far the cage has travelled from its corner to the climax spot. */
export function stepFocus(
  focus: number,
  on: boolean,
  dtS: number,
  perS = FINALE_CLEAR.on ? FINALE_CLEAR.focusPerS : 1.6,
): number {
  const goal = on ? 1 : 0;
  const d = goal - focus;
  const step = perS * dtS;
  return Math.abs(d) <= step ? goal : focus + Math.sign(d) * step;
}

/** Smooth (ease in-out) share of the way for a focus value. */
export function focusEase(focus: number): number {
  const k = Math.min(1, Math.max(0, focus));
  return k * k * (3 - 2 * k);
}

export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/** How the three-pip padlock counter reads: each pip is 'open' (broken), 'next' (the one to break) or 'shut'. */
export type PipState = 'open' | 'next' | 'shut';

/** The pips for `broken` locks gone out of `total`; the first lock still shut is the next one. */
export function pipStates(broken: number, total = 3): PipState[] {
  return Array.from({ length: total }, (_, i) =>
    i < broken ? 'open' : i === broken ? 'next' : 'shut',
  );
}

/** Padlocks still to break. */
export const locksLeft = (broken: number, total = 3): number => Math.max(0, total - broken);
