/**
 * Where the buy bar's buttons stand (pure: it reads only the view, so it is unit-tested). Every
 * button has a fixed slot, so a button that appears later never moves the ones already there.
 * The barrel rig stands at the bottom centre and the wall and the coin counter are above, so the
 * buttons take the two lanes beside the rig: sideways in one row along the bottom, upright
 * stacked in the lanes. Upright the bottom strip kept clear for the browser's bars is respected.
 * A reserved square (the later "next one now" chip) sits beside the helper's slot.
 */

import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT } from '../show/rig/rigRules';
import { BOTTOM_CLEAR_UPRIGHT, MENU_EDGE, MIN_TAP } from '../../ui/menu/menuFrame';
import { view } from '../../utils/view';
import type { BuyKind } from './buyOffers';

export interface BuyRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** A button's height, and its widest and narrowest. Never under 112 px (`MIN_TAP` is 96). */
export const BUTTON_HEIGHT = 120;
export const BUTTON_MAX_WIDTH = 200;
export const BUTTON_MIN_WIDTH = 112;
/** The gap between buttons, and the clear gap kept from the rig. */
export const BUTTON_GAP = 12;
const RIG_GAP = 16;
/** The widest the rig's picture is, as a share of its height (the pistol's 665 by 760). */
const RIG_ASPECT = 665 / 760;
/** The reserved chip's side. */
export const CHIP_SIZE = 112;
/** Upright the stack has room for two buttons a lane; sideways one row at the bottom. */
const BOTTOM_EDGE_SIDEWAYS = MENU_EDGE;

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
  const laneLeft = { from: view.left + MENU_EDGE, to: rig.x - RIG_GAP };
  const laneRight = { from: rig.x + rig.width + RIG_GAP, to: view.right - MENU_EDGE };
  const bottom = view.portrait
    ? view.bottom - BOTTOM_CLEAR_UPRIGHT
    : view.bottom - BOTTOM_EDGE_SIDEWAYS;
  const rowY = bottom - BUTTON_HEIGHT;
  const rowAbove = rowY - BUTTON_GAP - BUTTON_HEIGHT;
  const width = (lane: { from: number; to: number }, across: number): number =>
    Math.max(
      BUTTON_MIN_WIDTH,
      Math.min(BUTTON_MAX_WIDTH, (lane.to - lane.from - BUTTON_GAP * (across - 1)) / across),
    );
  const rect = (x: number, y: number, w: number): BuyRect => ({
    x,
    y,
    width: w,
    height: BUTTON_HEIGHT,
  });
  if (view.portrait) {
    const wl = width(laneLeft, 1);
    const wr = width(laneRight, 1);
    return {
      rig,
      buttons: {
        seat: rect(laneLeft.to - wl, rowY, wl),
        blaster: rect(laneRight.from, rowY, wr),
        helper: rect(laneLeft.to - wl, rowAbove, wl),
      },
      chip: { x: laneRight.from, y: rowAbove, width: CHIP_SIZE, height: CHIP_SIZE },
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
