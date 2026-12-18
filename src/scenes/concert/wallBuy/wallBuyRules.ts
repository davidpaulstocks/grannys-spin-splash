/**
 * Where buying on the wall stands (pure: it reads only the view, so it is unit-tested). On every
 * device the wall is the only place to buy: the ghost seat buys the next musician and the blaster
 * in Granny's hands buys the next blaster; a quiet readout row of small icons in the bottom-left
 * corner shows the two goals and a gold chip sits beside it.
 */

import { BOTTOM_CLEAR_UPRIGHT } from '../../../ui/menu/menuFrame';
import { isHandheld, type DeviceFacts } from '../../../ui/touchControls';
import { view } from '../../../utils/view';
import { BUY_BOTTOM_SIDEWAYS, BUY_SAFE_MARGIN, rigFootprint, type BuyRect } from '../buyBarLayout';
import { GHOST_MIN_ZONE_RADIUS } from '../buyBar.data';
import type { BuyKind } from '../buyOffers';
import { GHOST_ZONE_SHARE, SLOT_GAP, SLOT_MAX, SLOT_MIN } from './wallBuy.data';

/** The gap kept between the readout row and the rig, px. */
const RIG_KEEP = 16;

/** What buying on the wall lays out. */
export interface WallBuyLayout {
  /** The readout slots, in the fixed order seat, blaster. */
  readonly slots: Readonly<Record<BuyKind, BuyRect>>;
  /** Where the gold rewarded chip sits, beside the last slot. */
  readonly chip: BuyRect;
  /** The blaster's tap target: the rig's resting footprint. */
  readonly rig: BuyRect;
}

/** True when the pointer in use is a mouse (not a handheld's finger): the ghost seat then has a snug hit area and a hover. */
export function usingMouse(facts: DeviceFacts, fingerAim: boolean): boolean {
  return !isHandheld(facts) && !fingerAim;
}

/** The radius of the ghost seat's hit area: a finger gets the generous one, a mouse only a little over the ring. */
export function ghostZoneRadius(ringRadius: number, mouse: boolean): number {
  return mouse ? ringRadius * GHOST_ZONE_SHARE : Math.max(ringRadius, GHOST_MIN_ZONE_RADIUS);
}

/** True when two rectangles overlap. */
export function rectsOverlap(a: BuyRect, b: BuyRect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** The layout for the view as it is now. */
export function wallBuyLayout(): WallBuyLayout {
  const rig = rigFootprint();
  const left = view.left + BUY_SAFE_MARGIN;
  const bottom = view.portrait
    ? view.bottom - Math.max(BOTTOM_CLEAR_UPRIGHT, BUY_SAFE_MARGIN)
    : view.bottom - BUY_BOTTOM_SIDEWAYS;
  if (view.portrait) {
    // Upright the lanes beside the rig are narrow: the two slots stack in the left lane, the chip stands in the right.
    const leftLane = rig.x - RIG_KEEP - left;
    const rightFrom = rig.x + rig.width + RIG_KEEP;
    const rightLane = view.right - BUY_SAFE_MARGIN - rightFrom;
    const side = (lane: number): number => Math.max(SLOT_MIN, Math.min(SLOT_MAX, Math.floor(lane)));
    const sl = side(leftLane);
    const sr = side(rightLane);
    return {
      slots: {
        seat: { x: left, y: bottom - sl, width: sl, height: sl },
        blaster: { x: left, y: bottom - sl * 2 - SLOT_GAP, width: sl, height: sl },
      },
      chip: { x: rightFrom, y: bottom - sr, width: sr, height: sr },
      rig,
    };
  }
  // Sideways two slots and the chip share the lane left of the rig.
  const lane = rig.x - RIG_KEEP - left;
  const side = Math.max(SLOT_MIN, Math.min(SLOT_MAX, Math.floor((lane - SLOT_GAP * 2) / 3)));
  const slot = (i: number): BuyRect => ({
    x: left + i * (side + SLOT_GAP),
    y: bottom - side,
    width: side,
    height: side,
  });
  return {
    slots: { seat: slot(0), blaster: slot(1) },
    chip: slot(2),
    rig,
  };
}
