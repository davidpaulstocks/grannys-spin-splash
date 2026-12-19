/**
 * Where the empty target, the golden gramophone, pop-ups and visitors may not stand (pure,
 * unit-tested). Poki phone playtest, 2026-12-19: the target spawned beside the pause button and a
 * player paused by accident; Poki's white pill covers the top-left corner. Everything a finger
 * must reach keeps this far from both.
 */

import { PAUSE_HIT_SIZE, pausePointOn } from '../game/gigLayout';
import { pillBox } from './concertLeaderSpot';
import type { HudBox, HudView } from './concertHudLayout';

/** Nothing a player must hit stands within this many px of the pause button's rect or the pill box. */
export const KEEP_OUT_PX = 90;

/** A point. */
export interface KeepPt {
  readonly x: number;
  readonly y: number;
}

/** The pause button's tap rectangle on screen `v`. */
export function pauseRect(v: HudView): HudBox {
  const c = pausePointOn(v);
  return {
    x: c.x - PAUSE_HIT_SIZE / 2,
    y: c.y - PAUSE_HIT_SIZE / 2,
    width: PAUSE_HIT_SIZE,
    height: PAUSE_HIT_SIZE,
  };
}

/** The two boxes to keep clear of: the pause button and Poki's pill. */
export function keepOutBoxes(v: HudView): readonly HudBox[] {
  return [pauseRect(v), pillBox(v)];
}

/** The distance from `p` to the nearest edge of `box` (0 inside it). */
export function distanceToBox(p: KeepPt, box: HudBox): number {
  const dx = Math.max(box.x - p.x, 0, p.x - (box.x + box.width));
  const dy = Math.max(box.y - p.y, 0, p.y - (box.y + box.height));
  return Math.hypot(dx, dy);
}

/**
 * How far a ring of `radius` at `p` stands from the nearest keep-out box (its edge, not its
 * centre): negative when they overlap.
 */
export function clearanceOf(p: KeepPt, radius: number, boxes: readonly HudBox[]): number {
  let least = Infinity;
  for (const b of boxes) least = Math.min(least, distanceToBox(p, b) - radius);
  return least;
}

/** True when a ring of `radius` at `p` keeps `gap` px from every box. */
export function isClearOf(
  p: KeepPt,
  radius: number,
  boxes: readonly HudBox[],
  gap: number = KEEP_OUT_PX,
): boolean {
  return clearanceOf(p, radius, boxes) >= gap;
}

/**
 * Moves `target` aside by one radius (the target's own) when a visitor at `visitor` overlaps it, along
 * the line between them, away from the visitor; otherwise returns it unchanged.
 */
export function nudgeOffVisitor(
  target: KeepPt & { readonly radius: number },
  visitor: (KeepPt & { readonly radius: number }) | null,
): KeepPt {
  if (!visitor) return { x: target.x, y: target.y };
  const dx = target.x - visitor.x;
  const dy = target.y - visitor.y;
  const d = Math.hypot(dx, dy);
  if (d >= target.radius + visitor.radius) return { x: target.x, y: target.y };
  // Exactly on top of each other: step to the left, away from the pause corner at the right.
  const ux = d < 1e-6 ? -1 : dx / d;
  const uy = d < 1e-6 ? 0 : dy / d;
  return { x: target.x + ux * target.radius, y: target.y + uy * target.radius };
}
