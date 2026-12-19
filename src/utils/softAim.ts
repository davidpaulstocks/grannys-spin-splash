/**
 * Free aim with a soft snap (pure, no Phaser). The aim point is the pointer
 * unless it is inside an instrument's capture radius, where it snaps to that
 * instrument's centre. See `AIM_CAPTURE_SCALE` in config.ts for the reason.
 */

import type { AimResult, AimTarget } from '../types/input';
import { distance } from './math';

/** An instrument as the aim sees it: centre and body radius. */
export interface SoftAimTarget extends AimTarget {
  readonly r: number;
}

/** How wide an instrument's grab is: the larger of radius x scale and radius + extra. */
export function captureRadius(r: number, scale: number, extra: number): number {
  return Math.max(r * scale, r + extra);
}

/**
 * How far past its body each instrument's capture must reach so that no point between two rows of a
 * crowded wall is left uncaptured: half the closest centre-to-centre spacing, less the body's radius
 * (owner, 2026-12-14: "hard to target the in-between rows, especially when they're small"). Zero for a
 * sparse wall.
 */
export function denseReach(targets: readonly SoftAimTarget[]): number {
  let spacing = Infinity;
  let radius = 0;
  for (let i = 0; i < targets.length; i++) {
    const a = targets[i] as SoftAimTarget;
    radius = Math.max(radius, a.r);
    for (let j = i + 1; j < targets.length; j++) {
      const b = targets[j] as SoftAimTarget;
      spacing = Math.min(spacing, distance(a.x, a.y, b.x, b.y));
    }
  }
  return Number.isFinite(spacing) ? Math.max(0, spacing / 2 - radius) : 0;
}

/**
 * Resolves pointer + instruments to a snapped instrument or the free point.
 * `currentId` is the previous snap: it is kept until the pointer is `margin`
 * beyond its capture radius, and when two captures overlap the nearer centre
 * wins, with the current one kept unless another is nearer by more than
 * `margin`.
 */
export function resolveSoftAim(
  pointer: { readonly x: number; readonly y: number },
  targets: readonly SoftAimTarget[],
  currentId: number | null,
  scale: number,
  extra: number,
  margin: number,
): AimResult {
  let nearest: SoftAimTarget | null = null;
  let nearestDist = Infinity;
  let current: SoftAimTarget | null = null;
  let currentDist = Infinity;
  for (const t of targets) {
    const d = distance(pointer.x, pointer.y, t.x, t.y);
    const cap = captureRadius(t.r, scale, extra);
    if (d <= cap && d < nearestDist) {
      nearest = t;
      nearestDist = d;
    }
    if (t.id === currentId && d <= cap + margin) {
      current = t;
      currentDist = d;
    }
  }
  const chosen = current && currentDist <= nearestDist + margin ? current : nearest;
  return chosen
    ? { x: chosen.x, y: chosen.y, target: chosen, snapped: true }
    : { x: pointer.x, y: pointer.y, target: null, snapped: false };
}

/**
 * Free aim (2026-12-07; the owner: "the snapping to the spinners is feeling too awkward and
 * restrictive"). The water goes where the pointer is, on an instrument too: nothing pulls it to
 * the centre. A pointer on or just beside an instrument (its capture radius) still names that
 * instrument as the target, so the ring shows and the shot counts; only a pointer in that outer
 * rim is drawn in to `edge` x the body's radius, a few px, so water aimed at the rim lands on the
 * body. Where captures overlap the nearer centre has it.
 */
export function resolveFreeAim(
  pointer: { readonly x: number; readonly y: number },
  targets: readonly SoftAimTarget[],
  scale: number,
  extra: number,
  edge: number,
  magnet = 0,
): AimResult {
  let nearest: SoftAimTarget | null = null;
  let nearestDist = Infinity;
  for (const t of targets) {
    const d = distance(pointer.x, pointer.y, t.x, t.y);
    if (d <= captureRadius(t.r, scale, extra) && d < nearestDist) {
      nearest = t;
      nearestDist = d;
    }
  }
  if (!nearest) return { x: pointer.x, y: pointer.y, target: null, snapped: false };
  const reach = nearest.r * edge;
  const pull = nearestDist > reach ? reach / nearestDist : 1;
  // A gentle magnet: the water leans toward the centre by `magnet` of the way, so a near miss lands.
  const k = pull * (1 - magnet);
  return {
    x: nearest.x + (pointer.x - nearest.x) * k,
    y: nearest.y + (pointer.y - nearest.y) * k,
    target: nearest,
    snapped: true,
  };
}

/** The rectangle the aim may live in: the band's footprint, in logical px. */
export interface AimBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

/**
 * The band's bounding box: every instrument's centre, grown outward by
 * `grow` x its own radius (so a pointer pushed past the top row still lands
 * just inside that row's body). Null when there is nothing to aim at.
 */
export function aimBox(targets: readonly SoftAimTarget[], grow: number): AimBox | null {
  if (targets.length === 0) return null;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const t of targets) {
    const pad = t.r * grow;
    left = Math.min(left, t.x - pad);
    top = Math.min(top, t.y - pad);
    right = Math.max(right, t.x + pad);
    bottom = Math.max(bottom, t.y + pad);
  }
  return { left, top, right, bottom };
}

/** The point pulled into `box` (a point already inside is returned unchanged). */
export function clampToBox(
  point: { readonly x: number; readonly y: number },
  box: AimBox | null,
): { x: number; y: number } {
  if (!box) return { x: point.x, y: point.y };
  return {
    x: Math.min(box.right, Math.max(box.left, point.x)),
    y: Math.min(box.bottom, Math.max(box.top, point.y)),
  };
}

/**
 * The point kept from going below `box` (2026-12-07: a first-time mouse player parked the
 * crosshair on the grass under the wall for a whole gig and the water hit nothing). Up and
 * sideways stay free.
 */
export function keepOffGround(
  point: { readonly x: number; readonly y: number },
  box: AimBox | null,
  slack = 0,
): { x: number; y: number } {
  return { x: point.x, y: box ? Math.min(box.bottom + slack, point.y) : point.y };
}

/**
 * `box` grown to hold every extra aim target (a chair, a crate, the gramophone, an enemy, a flyer)
 * with its radius, so a target above the top row or beside the band can be aimed at on a finger or
 * thumb stick (owner: "the gramophone is slightly too high for my gun to hit"). Null stays null.
 */
export function growBoxToTargets(
  box: AimBox | null,
  points: readonly { readonly x: number; readonly y: number; readonly aimRadius: number }[],
): AimBox | null {
  if (!box || points.length === 0) return box;
  let { left, top, right, bottom } = box;
  for (const p of points) {
    left = Math.min(left, p.x - p.aimRadius);
    top = Math.min(top, p.y - p.aimRadius);
    right = Math.max(right, p.x + p.aimRadius);
    bottom = Math.max(bottom, p.y + p.aimRadius);
  }
  return { left, top, right, bottom };
}
