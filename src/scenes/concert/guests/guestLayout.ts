/** Where a guest star stands (pure, unit-tested): the side of the stage away from the cage, above the bottom edge. */

import { view } from '../../../utils/view';
import { BOTTOM_CLEAR_UPRIGHT } from '../../../ui/menu/menuFrame';
import { BUY_BOTTOM_SIDEWAYS, BUY_SAFE_MARGIN } from '../buyBarLayout';
import { GUEST_HEIGHT } from './guest.data';

/** The gap kept between a guest's feet and the top of the buttons under it, px. */
export const GUEST_BUTTON_GAP = 14;
/** A guest never stands higher than this share of the view's height from the top (the wall keeps the rest). */
export const GUEST_MIN_FOOT_SHARE = 0.5;
/** The painted backdrops have a post at each edge: a guest stands this share of the view's width in from the right. */
export const GUEST_EDGE_SHARE = 0.14;

/** Where a guest's feet are, and its height. */
export interface GuestSpot {
  readonly x: number;
  readonly footY: number;
  readonly height: number;
}

/** The top of the right lane's highest button (the view's bottom when none is there). */
export function rightStackTop(
  rects: readonly { x: number; y: number; width: number }[],
  centreX: number,
  bottom: number,
): number {
  const right = rects.filter((r) => r.x + r.width / 2 > centreX);
  return right.length > 0 ? Math.min(...right.map((r) => r.y)) : bottom;
}

/** The pure spot: at the right edge, feet `GUEST_BUTTON_GAP` above `stackTop`, never above the view's middle. */
export function guestSpotAt(
  right: number,
  stackTop: number,
  top: number,
  height: number,
  width: number,
  guestHeight: number = GUEST_HEIGHT,
): GuestSpot {
  const lowest = top + height * GUEST_MIN_FOOT_SHARE + guestHeight;
  return {
    x: right - Math.max(BUY_SAFE_MARGIN + guestHeight * 0.4, width * GUEST_EDGE_SHARE),
    footY: Math.max(lowest, stackTop - GUEST_BUTTON_GAP),
    height: guestHeight,
  };
}

/** The spot on this screen. */
export function guestSpot(): GuestSpot {
  // Nothing stands on the wall's right side now: a guest keeps clear of the bottom edge only.
  const clear = view.portrait
    ? Math.max(BOTTOM_CLEAR_UPRIGHT, BUY_SAFE_MARGIN)
    : BUY_BOTTOM_SIDEWAYS;
  return guestSpotAt(
    view.right,
    rightStackTop([], view.centreX, view.bottom - clear),
    view.top,
    view.height,
    view.width,
  );
}
