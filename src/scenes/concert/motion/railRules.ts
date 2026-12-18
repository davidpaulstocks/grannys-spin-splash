/**
 * How far an instrument may travel before it meets a neighbour (pure, unit-tested). A path is a
 * rectangle swept about the instrument's home; a neighbour is the rectangle it sweeps too (a still
 * one is a point), grown by its radius. The path is as long as it can be while the two stay a
 * margin apart, so no mover ever overlaps another musician, the ghost seat or the wall's edge.
 */

import { MAX_RANGE_PX, MIN_ORBIT_RY_PX, RAIL_MARGIN_PX } from './motion.data';
import type { Body } from './motion.types';

/** A body and how far it sweeps each way (zero for one that stands still). */
export interface Swept extends Body {
  readonly rx: number;
  readonly ry: number;
}

/** The room the area leaves a body of radius `r` at `at` along one axis, from its start `lo` over `size`. */
function boundsRoom(at: number, r: number, lo: number, size: number): number {
  return Math.max(0, Math.min(at - (lo + r), lo + size - r - at));
}

/** How far along one axis a body may go with `across` px of travel the other way, beside `others`. */
function range(
  self: Body,
  others: readonly Swept[],
  axis: 'x' | 'y',
  across: number,
  limit: number,
): number {
  let best = Math.min(MAX_RANGE_PX, limit);
  for (const o of others) {
    const t = self.r + o.r + RAIL_MARGIN_PX;
    const along = Math.abs(axis === 'x' ? o.x - self.x : o.y - self.y);
    const side = Math.abs(axis === 'x' ? o.y - self.y : o.x - self.x);
    const oAlong = axis === 'x' ? o.rx : o.ry;
    const oSide = axis === 'x' ? o.ry : o.rx;
    const gap = Math.max(0, side - across - oSide);
    if (gap >= t) continue;
    const room = along - oAlong - Math.sqrt(t * t - gap * gap);
    best = Math.min(best, Math.max(0, room));
  }
  return Math.max(0, best);
}

/** The area a wall may use. */
export interface Area {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** How far `self` may slide left and right beside `others`, px. */
export function swayRange(self: Body, others: readonly Swept[], area: Area): number {
  return range(self, others, 'x', 0, boundsRoom(self.x, self.r, area.x, area.width));
}

/** How far `self` may bob up and down beside `others`, px. */
export function bobRange(self: Body, others: readonly Swept[], area: Area): number {
  return range(self, others, 'y', 0, boundsRoom(self.y, self.r, area.y, area.height));
}

/** The ellipse `self` may orbit in beside `others` (its height first, then as wide as that leaves); null when too flat. */
export function orbitRange(
  self: Body,
  others: readonly Swept[],
  area: Area,
): { readonly rx: number; readonly ry: number } | null {
  const ry = range(self, others, 'y', 0, boundsRoom(self.y, self.r, area.y, area.height));
  if (ry < MIN_ORBIT_RY_PX) return null;
  const rx = range(self, others, 'x', ry, boundsRoom(self.x, self.r, area.x, area.width));
  return rx < MIN_ORBIT_RY_PX ? null : { rx, ry };
}
