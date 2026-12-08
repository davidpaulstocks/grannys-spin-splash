/**
 * Where a place's caged bandleader stands on the map (pure, so it is unit-tested). Granny walks to
 * a place and stands to one side of its landmark (`standSpot`); the cage goes on the other side, so
 * she never stands in front of it, and is kept inside the map so it is never cut off by an edge.
 */

import { CAGE_ASPECT } from '../show/cageRules';
import { PILL_DROP, PILL_HEIGHT, PILL_WIDTH } from './mapMarks';
import type { MapModel } from './mapModel';
import type { Point } from './mapRules';
import { standSide } from './walkRules';

/** The cage's height beside a landmark, px. */
export const MAP_CAGE_HEIGHT = 150;
/** The cage's bottom centre stands this far to the side of the place's point, and this far below it, px. */
export const MAP_CAGE_SIDE_PX = 124;
export const MAP_CAGE_DROP_PX = 78;
/** The cage keeps at least this far inside the map's edges, px. */
const EDGE_GAP_PX = 12;

/** The cage's width, px. */
export const MAP_CAGE_WIDTH = MAP_CAGE_HEIGHT * CAGE_ASPECT;

/** A cage squeezed against the map's edge stands this far above the star pill's top edge, px. */
const PILL_CLEARANCE_PX = 6;

/** `value` kept between `low` and `high` (`low` wins when the room is too small). */
function keep(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value));
}

/** Where the cage's bottom centre stands, from the place's point: opposite Granny's side, inside the map. */
export function captiveOffset(model: MapModel, place: Point): Point {
  const side = -standSide(model, place);
  const half = MAP_CAGE_WIDTH / 2 + EDGE_GAP_PX;
  const across = model.wide ? model.length : model.thickness;
  const down = model.wide ? model.thickness : model.length;
  const x = keep(place.x + side * MAP_CAGE_SIDE_PX, half, across - half) - place.x;
  const clear = Math.abs(x) >= PILL_WIDTH / 2 + MAP_CAGE_WIDTH / 2;
  const drop = clear ? MAP_CAGE_DROP_PX : PILL_DROP - PILL_HEIGHT / 2 - PILL_CLEARANCE_PX;
  const y = keep(place.y + drop, MAP_CAGE_HEIGHT + EDGE_GAP_PX, down - EDGE_GAP_PX) - place.y;
  return { x, y };
}
