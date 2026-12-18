/** Where the map is on the screen (pure given the container's place and the view). */

import { view } from '../../utils/view';

/** A point as the map's container offsets it. */
export interface MapContainerPlace {
  readonly x: number;
  readonly y: number;
}

/** The direction from the middle of the screen to the next place, for the back button's needle. */
export function backAngle(screen: { x: number; y: number } | null): number {
  if (!screen) return 0;
  return Math.atan2(screen.y - view.centreY, screen.x - view.centreX);
}

/** The stretch of the scroll axis on screen now, in map space. */
export function mapInView(wide: boolean, c: MapContainerPlace): { from: number; to: number } {
  return wide
    ? { from: view.left - c.x, to: view.right - c.x }
    : { from: view.top - c.y, to: view.bottom - c.y };
}

/** A point on the map as a point on the screen. */
export function mapToScreen(
  c: MapContainerPlace,
  map: { x: number; y: number },
): { x: number; y: number } {
  return { x: map.x + c.x, y: map.y + c.y };
}
