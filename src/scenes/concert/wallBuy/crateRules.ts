/**
 * Where the blaster crate hovers on the wall (pure, unit-tested): the free spot of the largest
 * clearance near the wall's middle, away from every instrument, the ghost seat and the corners the
 * thumbs and the readout use. It is searched on a grid and keeps the biggest ring that fits.
 */

import { layoutBand } from '../../../utils/grid';
import { bandMaxPerRow } from '../../game/gigLayout';
import type { BuyRect } from '../buyBarLayout';
import { ghostSpot } from '../ghostSeatRules';
import { CRATE_PAD, CRATE_RADII, CRATE_SEARCH_STEP } from './crate.data';

export interface CrateSpot {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

interface Circle {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** What the search needs: the obstacles, the corners kept clear, where it may stand and where it likes to. */
export interface CrateSearch {
  readonly circles: readonly Circle[];
  readonly keepOut: readonly BuyRect[];
  readonly bounds: BuyRect;
  readonly anchor: { readonly x: number; readonly y: number };
}

/** The gap between a circle at (x, y) of radius `r` and a rectangle (negative inside). */
export function circleRectGap(x: number, y: number, r: number, rect: BuyRect): number {
  const dx = Math.max(rect.x - x, 0, x - (rect.x + rect.width));
  const dy = Math.max(rect.y - y, 0, y - (rect.y + rect.height));
  if (dx === 0 && dy === 0) return -r;
  return Math.hypot(dx, dy) - r;
}

/** How much room a crate ring of radius `r` at (x, y) has to spare: negative when it overlaps something. */
export function slackAt(x: number, y: number, r: number, s: CrateSearch): number {
  let slack = Infinity;
  for (const c of s.circles)
    slack = Math.min(slack, Math.hypot(x - c.x, y - c.y) - c.r - r - CRATE_PAD);
  for (const k of s.keepOut) slack = Math.min(slack, circleRectGap(x, y, r, k));
  return slack;
}

/** The crate's spot: the biggest ring with room, nearest the anchor; in a crowded wall, the spot with the most room. */
export function crateSpot(s: CrateSearch): CrateSpot {
  let best: (CrateSpot & { score: number }) | null = null;
  for (const radius of CRATE_RADII) {
    const x0 = s.bounds.x + radius;
    const x1 = s.bounds.x + s.bounds.width - radius;
    const y0 = s.bounds.y + radius;
    const y1 = s.bounds.y + s.bounds.height - radius;
    let nearest: { x: number; y: number; d: number } | null = null;
    for (let y = y0; y <= Math.max(y0, y1); y += CRATE_SEARCH_STEP) {
      for (let x = x0; x <= Math.max(x0, x1); x += CRATE_SEARCH_STEP) {
        if (slackAt(x, y, radius, s) < 0) continue;
        const d = Math.hypot(x - s.anchor.x, y - s.anchor.y);
        if (!nearest || d < nearest.d) nearest = { x, y, d };
      }
    }
    if (nearest) return { x: nearest.x, y: nearest.y, radius };
  }
  // Nothing fits: the smallest ring where the most room is left.
  const radius = CRATE_RADII[CRATE_RADII.length - 1] ?? 48;
  const x0 = s.bounds.x + radius;
  const y0 = s.bounds.y + radius;
  for (let y = y0; y <= s.bounds.y + s.bounds.height - radius; y += CRATE_SEARCH_STEP) {
    for (let x = x0; x <= s.bounds.x + s.bounds.width - radius; x += CRATE_SEARCH_STEP) {
      const score = slackAt(x, y, radius, s);
      if (!best || score > best.score) best = { x, y, radius, score };
    }
  }
  return best ?? { x: s.anchor.x, y: s.anchor.y, radius };
}

/**
 * The obstacles for `seated` musicians in `area`: each one's place in the layout, and the ghost seat's
 * when it stands (the next place), all of a ring radius as the ghost seat is.
 */
export function wallCircles(area: BuyRect, seated: number, ghostOpen: boolean): readonly Circle[] {
  const count = Math.max(1, seated + (ghostOpen ? 1 : 0));
  const { positions } = layoutBand(
    count,
    area.x,
    area.y,
    area.width,
    area.height,
    bandMaxPerRow(count),
  );
  const r = ghostSpot(area, Math.max(0, count - 1)).radius;
  return positions.map((p) => ({ x: p.x, y: p.y, r }));
}
