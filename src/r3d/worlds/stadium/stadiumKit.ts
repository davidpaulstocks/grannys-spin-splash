/** Small sums every part of the Stadium's stage shares: where the goal line is, and where a thing lies on the sheet. */

import { FLOOR } from '../../diorama/diorama.data';
import type { Stage } from '../../diorama/dioramaRules';
import { BOXES, SHEET, type StadiumProp } from './stadium.data';

/** The far end of the field of play (where the Garden's fence stands). */
export const fenceZ = (s: Stage): number => (s.tall ? FLOOR.fence.tall : FLOOR.fence.wide);

/** Keeps a neighbour's colour out of the edge. */
const INSET = 1.5;

/** A thing's corners on the sheet: [left, top, right, bottom], 0 to 1. */
export function uvOf(id: StadiumProp): readonly [number, number, number, number] {
  const [x, y, w, h] = BOXES[id];
  return [
    (x + INSET) / SHEET.w,
    (y + INSET) / SHEET.h,
    (x + w - INSET) / SHEET.w,
    (y + h - INSET) / SHEET.h,
  ];
}

/** The middle of the white patch: a point there shows its own colour, and still sways. */
export function patch(): readonly [number, number] {
  const [x, y, w, h] = BOXES.white;
  return [(x + w / 2) / SHEET.w, (y + h / 2) / SHEET.h];
}
