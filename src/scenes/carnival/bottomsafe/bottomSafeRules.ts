/** Pure rules of the bottom gesture-safe band (no Phaser, unit-tested): how tall it is, and a pull read so it never needs a finger in it. */

import type { PullLimits } from '../controls/pullMap';
import type { Pt } from '../controls/slingRules';
import { BOTTOM_SAFE } from './bottomSafe.data';

export interface BandInput {
  /** The kill switch. */
  readonly on: boolean;
  /** A touchscreen whose main pointer is coarse (a phone or tablet). */
  readonly touch: boolean;
  readonly portrait: boolean;
  /** The browser's bottom safe-area inset, already in logical px (0 when it reports none). */
  readonly insetPx: number;
}

/** The band's height, logical px: 0 on a desktop, sideways with no inset, or with the switch off. */
export function bandPxFor(i: BandInput): number {
  if (!i.on || !i.touch) return 0;
  const inset = i.insetPx > 0 ? i.insetPx + BOTTOM_SAFE.insetPadPx : 0;
  return i.portrait ? Math.max(BOTTOM_SAFE.uprightPx, inset) : inset;
}

export interface SafePull {
  readonly anchor: Pt;
  readonly pt: Pt;
  readonly limits: PullLimits;
}

/**
 * The press at `anchor` dragged to `pt`, re-read so the full pull lands at or above `bandTop`:
 * a press too low (or inside the band) is moved up to `minRoomPx` above it with the finger moved
 * the same, the finger is clamped at the band's top (going further does nothing), and the full pull
 * is shortened to the room left above the band when that is less. With `bandTop` null nothing changes.
 */
export function safePull(anchor: Pt, pt: Pt, limits: PullLimits, bandTop: number | null): SafePull {
  if (bandTop === null) return { anchor, pt, limits };
  const ay = Math.min(anchor.y, bandTop - BOTTOM_SAFE.minRoomPx);
  const shift = anchor.y - ay;
  const fullPx = Math.min(limits.fullPx, Math.max(BOTTOM_SAFE.minRoomPx, bandTop - ay));
  return {
    anchor: { x: anchor.x, y: ay },
    pt: { x: pt.x, y: Math.min(pt.y - shift, bandTop) },
    limits: { minPx: Math.min(limits.minPx, fullPx * BOTTOM_SAFE.deadShare), fullPx },
  };
}

/**
 * With no band: a press near the screen's foot (beside the launcher, on a sideways screen) has less room
 * below it than a full pull, so the full pull is the room there is. The mouse could only reach two thirds.
 */
export function edgeLimits(anchorY: number, bottom: number, limits: PullLimits): PullLimits {
  const room = Math.max(BOTTOM_SAFE.shortestFullPx, bottom - BOTTOM_SAFE.edgePadPx - anchorY);
  if (room >= limits.fullPx) return limits;
  return { minPx: Math.min(limits.minPx, room * BOTTOM_SAFE.deadShare), fullPx: room };
}

/** How far up to raise the launcher's pivot for a band of `bandPx` (upright only). */
export function liftFor(bandPx: number, portrait: boolean): number {
  return portrait ? bandPx * BOTTOM_SAFE.liftShare : 0;
}
