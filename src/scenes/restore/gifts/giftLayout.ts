/**
 * Where the stand and the box stand (pure, unit-tested). Sideways the stand is beside the cage and
 * the box lands to its right, on the ground line. Upright the barrel rig fills the bottom middle,
 * so the stand sits on the cage's roof and the box lands on top of it, clear of the rig.
 */

import type { Point, Rect } from '../restore.types';
import { BOX, STAND, UPRIGHT } from './gifts.data';

export interface GiftSpots {
  /** The stand's plinth (bottom middle). */
  readonly stand: Point;
  /** The box's feet. */
  readonly box: Point;
}

/** The stand's height from its plinth's bottom to the top of its picture, px. */
export function standHeight(): number {
  return STAND.plinthHeight + STAND.lift + STAND.pictureHeight;
}

/** The two spots, given the leader's own stand point and cage box. */
export function giftSpots(standPoint: Point, cage: Rect, portrait: boolean): GiftSpots {
  if (!portrait) {
    return {
      stand: standPoint,
      box: { x: standPoint.x + BOX.offsetX, y: standPoint.y - BOX.sidewaysLiftPx },
    };
  }
  const stand = { x: cage.x + cage.width / 2, y: cage.y - UPRIGHT.roofGap };
  return { stand, box: { x: stand.x, y: stand.y - standHeight() - UPRIGHT.boxGap } };
}
