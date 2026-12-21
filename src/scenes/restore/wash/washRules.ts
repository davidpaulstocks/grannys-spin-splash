/** wash/'s pure rules: the bleed of a held jet, a bloom's growth, a flood's sweep, a blot's outline and size. */

import { BLEED_AFTER_MS, BLEED_FULL_MS, BLEED_MAX_SCALE, BLEED_STILL_PX } from '../restore.data';
import { WASH_FLOOD_SPACING, WASH_HOLD_GAP_MS } from './wash.data';

/** Where a jet has been held and since when (ms on the wash's own clock); `at` is the last landing's time. */
export interface HoldState {
  readonly x: number;
  readonly y: number;
  readonly since: number;
  readonly at: number;
}

/** How wide a patch is against the brush after a jet has been held still for `heldMs`: 1, rising smoothly to `BLEED_MAX_SCALE`. */
export function bleedScale(heldMs: number): number {
  if (heldMs <= BLEED_AFTER_MS) return 1;
  const p = Math.min(1, (heldMs - BLEED_AFTER_MS) / (BLEED_FULL_MS - BLEED_AFTER_MS));
  return 1 + (BLEED_MAX_SCALE - 1) * (p * p * (3 - 2 * p));
}

/** The hold after a landing at (x, y) at time `now`: kept if it is near and soon after the last, else started afresh. */
export function trackHold(prev: HoldState | null, x: number, y: number, now: number): HoldState {
  if (
    prev &&
    now - prev.at <= WASH_HOLD_GAP_MS &&
    Math.hypot(x - prev.x, y - prev.y) <= BLEED_STILL_PX
  ) {
    return { x: prev.x, y: prev.y, since: prev.since, at: now };
  }
  return { x, y, since: now, at: now };
}

/** The radius a stamp really leaves: `radius` times the bleed of the hold. */
export function bledRadius(radius: number, hold: HoldState): number {
  return radius * bleedScale(hold.at - hold.since);
}

/** Ease-out (cubic) of progress 0 to 1. */
export function easeOut(p: number): number {
  const q = 1 - Math.min(1, Math.max(0, p));
  return 1 - q * q * q;
}

/** The radius a bloom of `target` has reached after `elapsed` of `ms`. */
export function growerRadius(target: number, elapsed: number, ms: number): number {
  return ms <= 0 ? target : target * easeOut(elapsed / ms);
}

/** The scale of a blot picture (a texture of `half` logical px a side-half at `renderScale`) to stand `radius` logical px wide in a mask at `maskScale`. */
export function blobScale(
  radius: number,
  maskScale: number,
  half: number,
  renderScale: number,
): number {
  return (radius * maskScale) / (half * renderScale);
}

/** Radius multiple of a blot's outline at angle step `i` of `n` for `variant`: a gentle wander, never below 1 - 2 * wobble. */
export function outlineRadius(i: number, n: number, variant: number, wobble: number): number {
  const a = (i / n) * Math.PI * 2;
  const v = variant + 1;
  return 1 + wobble * (0.6 * Math.sin(a * (2 + v) + v) + 0.4 * Math.sin(a * (5 + v * 2) + v * 1.7));
}

/** A rectangle of picture in px: the band a flood clears. */
export interface FloodBand {
  readonly left: number;
  readonly width: number;
  readonly y0: number;
  readonly y1: number;
}

/** The band of the picture from `topShare` to `bottomShare` of its height (each 0 to 1, in either order). */
export function floodBand(
  left: number,
  top: number,
  width: number,
  height: number,
  topShare: number,
  bottomShare: number,
): FloodBand {
  const a = Math.min(topShare, bottomShare);
  const b = Math.max(topShare, bottomShare);
  return {
    left,
    width,
    y0: top + Math.max(0, a) * height,
    y1: top + Math.min(1, b) * height,
  };
}

/**
 * The blot centres a sweep lays as it moves from `fromProgress` to `toProgress` (0 to 1 across the
 * band, left to right): columns `radius * WASH_FLOOD_SPACING` apart, rows the same, the first
 * column at the band's left edge. Called with each frame's progress after the last, each centre is listed once.
 */
export function sweepCentres(
  band: FloodBand,
  radius: number,
  fromProgress: number,
  toProgress: number,
): { x: number; y: number }[] {
  const step = Math.max(1, radius * WASH_FLOOD_SPACING);
  const first = fromProgress <= 0 ? 0 : Math.floor((fromProgress * band.width) / step) + 1;
  const last = Math.floor((toProgress * band.width) / step + 1e-9);
  const rows = Math.max(1, Math.ceil((band.y1 - band.y0) / step));
  const out: { x: number; y: number }[] = [];
  for (let c = first; c <= last; c++) {
    for (let r = 0; r <= rows; r++) {
      out.push({ x: band.left + c * step, y: Math.min(band.y1, band.y0 + r * step) });
    }
  }
  return out;
}
