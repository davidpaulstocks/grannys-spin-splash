/** Where the ghost seat stands and how big it is (pure, unit-tested): the next musician's place on the wall as it will be laid out. */

import { layoutBand } from '../../utils/grid';
import { bandMaxPerRow } from '../game/gigLayout';

export interface GhostSpot {
  readonly x: number;
  readonly y: number;
  /** The ring's radius, px. */
  readonly radius: number;
}

/** A seat's picture fills this share of its cell's shorter side (as in `fitScaleForBand`), and the ring is a little inside it. */
const CELL_SHARE = 0.42;
const RING_SHARE = 1.05;
const MIN_RADIUS = 40;
const MAX_RADIUS = 96;

/** Where seat number `seated + 1` stands once it is bought: `slot` (default the last place) in the layout of `seated + 1` musicians in `area`. */
export function ghostSpot(
  area: { x: number; y: number; width: number; height: number },
  seated: number,
  slot?: number,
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
  return { x: at.x, y: at.y, radius };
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
 * Pure and deterministic; ties go to the lowest place.
 */
export function pickGhostSlot(
  slots: readonly { x: number; y: number }[],
  previous: { x: number; y: number } | null,
  minGap: number,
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
  const pool = free.length > 0 ? free : slots.map((_, g) => g);
  let best = pool[0] ?? last;
  for (const g of pool) if (score(g) > score(best)) best = g;
  return best;
}
