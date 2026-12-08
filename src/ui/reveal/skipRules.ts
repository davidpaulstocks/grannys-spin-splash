/**
 * Where the reveal's SKIP button stands (pure, unit-tested). The reveal is drawn in a design box the
 * camera may show smaller (`zoom` below 1 on an upright phone), so the button is scaled up by
 * 1/zoom to stay at least `minTap` screen pixels tall, and stands `SKIP_CLEAR_PX` screen pixels
 * above the bottom of what the screen shows (clear of a phone's browser bar), in the middle.
 */

/** Screen pixels kept clear below the button. */
export const SKIP_CLEAR_PX = 40;

export interface SkipSpot {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

/** The button's middle and scale: `bottom` and `centreX` are in the design's coordinates, `height` the button's own drawn height. */
export function skipButtonSpot(
  zoom: number,
  bottom: number,
  centreX: number,
  height: number,
  minTap: number,
): SkipSpot {
  const scale = Math.max(1, minTap / height) / zoom;
  return { x: centreX, y: bottom - SKIP_CLEAR_PX / zoom - (height * scale) / 2, scale };
}
