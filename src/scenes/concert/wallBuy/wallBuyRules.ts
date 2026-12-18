/**
 * Where mouse-mode buying stands (pure: it reads only the view, so it is unit-tested). A player
 * whose latest pointer is a mouse buys on the wall: the ghost seat buys the next musician, the
 * blaster in Granny's hands buys the next blaster, a floating bubble buys the next helper level;
 * a quiet readout row of small icons in the bottom-left corner shows the three goals and a gold
 * chip sits beside it. The corner buttons are for a finger.
 */

import { BOTTOM_CLEAR_UPRIGHT } from '../../../ui/menu/menuFrame';
import { isHandheld, type DeviceFacts } from '../../../ui/touchControls';
import { view } from '../../../utils/view';
import { BUY_BOTTOM_SIDEWAYS, BUY_SAFE_MARGIN, rigFootprint, type BuyRect } from '../buyBarLayout';
import { GHOST_MIN_ZONE_RADIUS } from '../buyBar.data';
import type { BuyKind } from '../buyOffers';
import {
  BUBBLE_GAP,
  BUBBLE_RADIUS,
  GHOST_ZONE_SHARE,
  SLOT_GAP,
  SLOT_MAX,
  SLOT_MIN,
  TOP_KEEP,
} from './wallBuy.data';

/** The gap kept between the readout row and the rig, px. */
const RIG_KEEP = 16;

/** A round target. */
export interface Circle {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The ghost seat's centre and ring radius. */
export interface GhostPlace {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/** What mouse-mode buying lays out. */
export interface WallBuyLayout {
  /** The readout slots, in the fixed order seat, blaster, helper. */
  readonly slots: Readonly<Record<BuyKind, BuyRect>>;
  /** Where the gold rewarded chip sits, beside the last slot. */
  readonly chip: BuyRect;
  /** The blaster's click target: the rig's resting footprint. */
  readonly rig: BuyRect;
  /** The helper bubble, or null when the ghost seat is not on screen. */
  readonly bubble: Circle | null;
}

/** True when buying is done on the wall: the device is not a handheld and the latest pointer is not a finger. */
export function mouseBuying(facts: DeviceFacts, fingerAim: boolean): boolean {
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

/** True when a circle and a rectangle overlap. */
export function circleHitsRect(c: Circle, r: BuyRect): boolean {
  const nx = Math.max(r.x, Math.min(c.x, r.x + r.width));
  const ny = Math.max(r.y, Math.min(c.y, r.y + r.height));
  return (c.x - nx) ** 2 + (c.y - ny) ** 2 < c.r * c.r;
}

/** True when two circles overlap. */
export function circlesOverlap(a: Circle, b: Circle): boolean {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r) ** 2;
}

/** The first spot around the ghost seat's hit area where the bubble fits on screen, off the rig. */
export function bubbleSpot(ghost: GhostPlace, rig: BuyRect): Circle | null {
  const reach = ghostZoneRadius(ghost.radius, true) + BUBBLE_RADIUS + BUBBLE_GAP;
  const spots = [
    { x: ghost.x + reach, y: ghost.y },
    { x: ghost.x - reach, y: ghost.y },
    { x: ghost.x, y: ghost.y - reach },
    { x: ghost.x, y: ghost.y + reach },
  ];
  const keep = BUY_SAFE_MARGIN + BUBBLE_RADIUS;
  for (const s of spots) {
    const c = { ...s, r: BUBBLE_RADIUS };
    const inside =
      c.x >= view.left + keep &&
      c.x <= view.right - keep &&
      c.y >= view.top + TOP_KEEP &&
      c.y <= view.bottom - keep;
    if (inside && !circleHitsRect(c, rig)) return c;
  }
  return null;
}

/** The mouse-mode layout for the view as it is now, given the ghost seat's place (null once the band is full). */
export function wallBuyLayout(ghost: GhostPlace | null): WallBuyLayout {
  const rig = rigFootprint();
  const left = view.left + BUY_SAFE_MARGIN;
  const bottom = view.portrait
    ? view.bottom - Math.max(BOTTOM_CLEAR_UPRIGHT, BUY_SAFE_MARGIN)
    : view.bottom - BUY_BOTTOM_SIDEWAYS;
  // Three slots and the chip share the lane left of the rig.
  const lane = rig.x - RIG_KEEP - left;
  const side = Math.max(SLOT_MIN, Math.min(SLOT_MAX, Math.floor((lane - SLOT_GAP * 3) / 4)));
  const slot = (i: number): BuyRect => ({
    x: left + i * (side + SLOT_GAP),
    y: bottom - side,
    width: side,
    height: side,
  });
  return {
    slots: { seat: slot(0), blaster: slot(1), helper: slot(2) },
    chip: slot(3),
    rig,
    bubble: ghost ? bubbleSpot(ghost, rig) : null,
  };
}
