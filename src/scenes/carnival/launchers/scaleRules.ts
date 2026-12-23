/**
 * The six scale classes as rules (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 4.3; pure,
 * unit-tested in `tests/unit/scaleRules.test.ts`): how tall a launcher's rig stands in the bottom band,
 * how much of its picture the hands may take, and from "towering" on the tiny Granny who stands at the
 * controls instead. Data and rules only: nothing reads them for drawing until the new rigs are painted
 * at their sizes (today every launcher keeps `RIG_HEIGHT_SHARE_UPRIGHT` / `RIG_HEIGHT_SHARE`), so the
 * art can switch on a launcher at a time with `rigHeightFor(id, portrait, row.artReady)`.
 */

import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT } from '../../show/rig/rigRules';
import { rowOf } from './catalogRules';
import type { ScaleClass } from './catalog.types';

/** One class: its rig height upright (sideways keeps the same ratio to today's), the hands' most, the tiny Granny. */
export interface ScaleSpec {
  readonly name: string;
  /** Share of the view's height the rig stands, upright. */
  readonly uprightShare: number;
  /** The most of the picture's height the hands may take (0: no hands). */
  readonly handsMax: number;
  /** The tiny Granny at the controls, as a share of the rig's height (0: none, the hands hold it). */
  readonly tinyGranny: number;
}

export const SCALE_CLASSES: Readonly<Record<ScaleClass, ScaleSpec>> = {
  1: { name: 'in the hand', uprightShare: 0.28, handsMax: 0.35, tinyGranny: 0 },
  2: { name: 'two-handed', uprightShare: 0.31, handsMax: 0.32, tinyGranny: 0 },
  3: { name: 'on a stand', uprightShare: 0.34, handsMax: 0.25, tinyGranny: 0 },
  4: { name: 'on wheels', uprightShare: 0.38, handsMax: 0.15, tinyGranny: 0 },
  5: { name: 'towering', uprightShare: 0.44, handsMax: 0, tinyGranny: 0.1 },
  6: { name: 'colossal', uprightShare: 0.48, handsMax: 0, tinyGranny: 0.05 },
};

/** The share of the view's height a class's rig stands: upright as the table, sideways in the same ratio to today's. */
export function rigHeightShare(scale: ScaleClass, portrait: boolean): number {
  const up = SCALE_CLASSES[scale].uprightShare;
  return portrait ? up : (up / RIG_HEIGHT_SHARE_UPRIGHT) * RIG_HEIGHT_SHARE;
}

/** How much bigger than today a class's rig stands (S1 0.88 to S6 1.5). */
export function scaleAgainstToday(scale: ScaleClass): number {
  return SCALE_CLASSES[scale].uprightShare / RIG_HEIGHT_SHARE_UPRIGHT;
}

/** Whether a class is held in hands (S1 to S4) or worked by a tiny Granny (S5, S6). */
export function heldInHands(scale: ScaleClass): boolean {
  return SCALE_CLASSES[scale].handsMax > 0;
}

/** The rig height for launcher `id`: its class's once its new art is in (`artReady`), today's otherwise. */
export function rigHeightFor(id: string, portrait: boolean, artReady: boolean): number {
  const row = rowOf(id);
  if (!row || !artReady) return portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE;
  return rigHeightShare(row.scale, portrait);
}
