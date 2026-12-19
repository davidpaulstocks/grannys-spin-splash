/** Where the ghost seat stands and how big it is (pure, unit-tested): the next musician's place on the wall as it will be laid out. */

import { layoutBand } from '../../utils/grid';
import { bandMaxPerRow } from '../game/gigLayout';
import { view } from '../../utils/view';

export interface GhostSpot {
  readonly x: number;
  readonly y: number;
  /** The ring's radius, px. */
  readonly radius: number;
}

/** A seat's picture fills this share of its cell's shorter side (as in `fitScaleForBand`), and the ring is a little inside it. */
const CELL_SHARE = 0.42;
const RING_SHARE = 1.1;
const MIN_RADIUS = 48;
const MAX_RADIUS = 96;
/** The ring breathes up to this much bigger than its radius. */
const RING_PULSE = 1.12;
/** A buyable chair stays this many screen px (not logical px) inside every edge of the frame. */
export const GHOST_EDGE_MARGIN_PX = 24;

/** The part of the view this needs. */
export interface ViewBounds {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/**
 * Moves a spot so its whole ring (with its breathing) stands at least `margin` logical px inside
 * `bounds`; when the ring cannot fit even so, it is shrunk to what fits. Pure.
 */
export function keepSpotInView(spot: GhostSpot, bounds: ViewBounds, margin: number): GhostSpot {
  const room = Math.min(bounds.right - bounds.left, bounds.bottom - bounds.top) / 2 - margin;
  const radius = Math.min(spot.radius, Math.max(0, room / RING_PULSE));
  const reach = radius * RING_PULSE + margin;
  const x = Math.min(bounds.right - reach, Math.max(bounds.left + reach, spot.x));
  const y = Math.min(bounds.bottom - reach, Math.max(bounds.top + reach, spot.y));
  return { x, y, radius };
}

/** The margin in logical px that is `GHOST_EDGE_MARGIN_PX` screen px on a frame this many px wide (the view's own width when unknown). */
export function ghostMarginLogical(viewWidth: number, framePx: number): number {
  return framePx > 0 ? (GHOST_EDGE_MARGIN_PX * viewWidth) / framePx : GHOST_EDGE_MARGIN_PX;
}

/** Where seat number `seated + 1` stands once it is bought: `slot` (default the last place) in the layout of `seated + 1` musicians in `area`. */
export function ghostSpot(
  area: { x: number; y: number; width: number; height: number },
  seated: number,
  slot?: number,
  framePx: number = typeof window === 'undefined' ? 0 : window.innerWidth,
): GhostSpot {
  const count = seated + 1;
  const { positions, cols, rows } = layoutBand(
    count,
    area.x,
    area.y,
    area.width,
    area.height,
    bandMaxPerRow(count),
  );
  const at = positions[slot ?? count - 1] ?? {
    x: area.x + area.width / 2,
    y: area.y + area.height / 2,
  };
  const cell = Math.min(area.width / cols, area.height / rows);
  const radius = Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, cell * CELL_SHARE * RING_SHARE));
  return keepSpotInView(
    { x: at.x, y: at.y, radius },
    view,
    ghostMarginLogical(view.width, framePx),
  );
}

/** The share (0 to 1) of the next seat's price the bank holds, quantised to `steps` so a picture can be reused. */
export function fillStep(coins: number, price: number, steps: number): number {
  if (price <= 0) return steps;
  return Math.min(steps, Math.max(0, Math.floor((coins / price) * steps)));
}

/** The places of a band of `count` in `area` (the ghost's candidates). */
export function slotsOf(
  area: { x: number; y: number; width: number; height: number },
  count: number,
): readonly { x: number; y: number }[] {
  return layoutBand(count, area.x, area.y, area.width, area.height, bandMaxPerRow(count)).positions;
}

/**
 * Which of `slots` the next ghost seat stands in once a musician has just sat down (the musicians
 * take the other places in order, so the newcomer is in the last one that is not the ghost's): the
 * free place farthest from the newcomer, never within `minGap` of where the last ghost stood.
 * Pure and deterministic; ties go to the lowest place. `clearance(g)` (optional) is how far the ring
 * in place `g` stands from the pause button and Poki's pill: places clear by at least `need` px are
 * preferred, and when none is, the best-clear ones (keepOut.ts).
 */
export function pickGhostSlot(
  slots: readonly { x: number; y: number }[],
  previous: { x: number; y: number } | null,
  minGap: number,
  clearance?: (slot: number) => number,
  need = 0,
): number {
  const last = slots.length - 1;
  if (last <= 0) return Math.max(0, last);
  const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number =>
    Math.hypot(a.x - b.x, a.y - b.y);
  const score = (g: number): number => {
    const newcomer = slots[g === last ? last - 1 : last];
    const at = slots[g];
    return newcomer && at ? dist(at, newcomer) : 0;
  };
  const free = slots
    .map((_, g) => g)
    .filter((g) => {
      const at = slots[g];
      return !previous || !at || dist(at, previous) >= minGap;
    });
  const base = free.length > 0 ? free : slots.map((_, g) => g);
  const pool = clearance ? clearOf(base, clearance, need) : base;
  let best = pool[0] ?? last;
  for (const g of pool) if (score(g) > score(best)) best = g;
  return best;
}

/** The places of `pool` that are clear by `need`, else those clearest of all. */
function clearOf(
  pool: readonly number[],
  clearance: (slot: number) => number,
  need: number,
): number[] {
  const clear = pool.filter((g) => clearance(g) >= need);
  if (clear.length > 0) return clear;
  const most = Math.max(...pool.map(clearance));
  return pool.filter((g) => clearance(g) >= most - 1e-6);
}
