/**
 * Where the buy bar's buttons stand (pure: it reads only the view, so it is unit-tested). Every
 * button has a fixed slot, so a button that appears later never moves the ones already there.
 * The barrel rig stands at the bottom centre and the wall and the coin counter are above, so the
 * buttons take the two lanes beside the rig: sideways in one row along the bottom, upright
 * stacked in the lanes. Upright the bottom strip kept clear for the browser's bars is respected.
 * A reserved square (the later "next one now" chip) sits beside the helper's slot.
 */

import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT } from '../show/rig/rigRules';
import { BOTTOM_CLEAR_UPRIGHT, MIN_TAP } from '../../ui/menu/menuFrame';
import { view } from '../../utils/view';
import type { BuyKind } from './buyOffers';

export interface BuyRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A button's height, and its widest and narrowest. Sideways 156 is the most the rows under the wall allow. */
export const BUTTON_HEIGHT = 156;
/**
 * Upright the wall's lanes leave 264 px above the clear strip for two stacked rows: the two main
 * buttons (MUSICIAN, BLASTER) take the lower row at 140, the later ones (HELPER and the chip) the
 * upper row at 112 (a phone held upright scales 720 logical px to about 414 CSS px).
 */
export const BUTTON_HEIGHT_UPRIGHT = 140;
export const UPPER_ROW_HEIGHT_UPRIGHT = 112;
export const BUTTON_MAX_WIDTH = 232;
export const BUTTON_MIN_WIDTH = 128;
/** The gap between buttons, and the clear gap kept from the rig. */
export const BUTTON_GAP = 12;
const RIG_GAP = 16;
/** The widest the rig's picture is, as a share of its height (the pistol's 665 by 760). */
const RIG_ASPECT = 665 / 760;
/** The reserved chip's side. */
export const CHIP_SIZE = 128;
/** Upright the stack has room for two buttons a lane; sideways one row at the bottom. */
/**
 * The least a button keeps from every screen edge, logical px: 32 is 18 CSS px on a phone held
 * upright (720 logical across about 414 CSS px), so a
 * thumb never has to reach into a corner or the browser's rounded edge.
 */
export const BUY_SAFE_MARGIN = 32;
/** Sideways the wall's rows leave no more than this under the buttons (24 logical is 16 CSS px on a phone held sideways). */
export const BUY_BOTTOM_SIDEWAYS = 24;

/** What the layout gives: a slot per kind and the reserved chip slot. */
export interface BuyBarLayout {
  readonly buttons: Readonly<Record<BuyKind, BuyRect>>;
  readonly chip: BuyRect;
  /** The rig's resting footprint the buttons keep clear of. */
  readonly rig: BuyRect;
}

/** The barrel rig's resting footprint (wider than it is when it turns, which it does in front of the buttons). */
export function rigFootprint(): BuyRect {
  const height = view.height * (view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE);
  const half = (height * RIG_ASPECT) / 2;
  return { x: view.centreX - half, y: view.bottom - height, width: half * 2, height };
}

/** The buy bar's slots for the view as it is now. */
export function buyBarLayout(): BuyBarLayout {
  const rig = rigFootprint();
  const laneLeft = { from: view.left + BUY_SAFE_MARGIN, to: rig.x - RIG_GAP };
  const laneRight = { from: rig.x + rig.width + RIG_GAP, to: view.right - BUY_SAFE_MARGIN };
  const bottom = view.portrait
    ? view.bottom - Math.max(BOTTOM_CLEAR_UPRIGHT, BUY_SAFE_MARGIN)
    : view.bottom - BUY_BOTTOM_SIDEWAYS;
  const height = view.portrait ? BUTTON_HEIGHT_UPRIGHT : BUTTON_HEIGHT;
  const rowY = bottom - height;
  const rowAbove = rowY - BUTTON_GAP - UPPER_ROW_HEIGHT_UPRIGHT;
  const width = (lane: { from: number; to: number }, across: number): number =>
    Math.max(
      BUTTON_MIN_WIDTH,
      Math.min(BUTTON_MAX_WIDTH, (lane.to - lane.from - BUTTON_GAP * (across - 1)) / across),
    );
  const rect = (x: number, y: number, w: number): BuyRect => ({
    x,
    y,
    width: w,
    height,
  });
  if (view.portrait) {
    const wl = width(laneLeft, 1);
    const wr = width(laneRight, 1);
    return {
      rig,
      buttons: {
        seat: rect(laneLeft.to - wl, rowY, wl),
        blaster: rect(laneRight.from, rowY, wr),
        helper: { ...rect(laneLeft.to - wl, rowAbove, wl), height: UPPER_ROW_HEIGHT_UPRIGHT },
      },
      chip: {
        x: laneRight.from,
        y: rowAbove,
        width: UPPER_ROW_HEIGHT_UPRIGHT,
        height: UPPER_ROW_HEIGHT_UPRIGHT,
      },
    };
  }
  const wl = width(laneLeft, 2);
  const wr = width(laneRight, 2);
  return {
    rig,
    buttons: {
      seat: rect(laneLeft.to - wl, rowY, wl),
      blaster: rect(laneLeft.to - wl * 2 - BUTTON_GAP, rowY, wl),
      helper: rect(laneRight.from, rowY, wr),
    },
    chip: { x: laneRight.from + wr + BUTTON_GAP, y: rowY, width: CHIP_SIZE, height: CHIP_SIZE },
  };
}

/** The smallest a tap target may be: the menus' rule, re-exported so a test can name it. */
export const BUY_MIN_TAP = MIN_TAP;
