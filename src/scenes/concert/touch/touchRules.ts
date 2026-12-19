/** The pure rules of the Concert's phone controls: where the stick puts the crosshair, which hint hand shows, and whether a landing was a hit. */

import { GRAB_GAIN, GRAB_IGNORE_MS, GRAB_IGNORE_PX, HIT_SLACK_PX } from './touch.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}
export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}
export interface Disc extends Pt {
  readonly r: number;
}

/** One step of the grab: the aim moves by the thumb's movement times the gain, kept inside `box`. A tiny move just after touch-down is ignored (no jump on pickup). */
export function grabStep(aim: Pt, move: Pt, sinceDownMs: number, box: Box, gain = GRAB_GAIN): Pt {
  if (sinceDownMs < GRAB_IGNORE_MS && Math.hypot(move.x, move.y) < GRAB_IGNORE_PX) return aim;
  return {
    x: Math.min(box.right, Math.max(box.left, aim.x + move.x * gain)),
    y: Math.min(box.bottom, Math.max(box.top, aim.y + move.y * gain)),
  };
}

/** One eased step toward `to` over `deltaMs`. */
export function easeStep(from: Pt, to: Pt, deltaMs: number, ratePerS: number): Pt {
  const k = 1 - Math.exp((-ratePerS * deltaMs) / 1000);
  return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
}

/** True when a touch at screen y is in the grab zone: the lower `share` of the view. */
export function inGrabZone(y: number, top: number, bottom: number, share: number): boolean {
  return y >= bottom - (bottom - top) * share;
}

/** The smallest box holding every disc, each grown by `grow` of its radius; null with none. */
export function boxOf(discs: readonly Disc[], grow: number): Box | null {
  if (discs.length === 0) return null;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const d of discs) {
    const pad = d.r * grow;
    left = Math.min(left, d.x - pad);
    top = Math.min(top, d.y - pad);
    right = Math.max(right, d.x + pad);
    bottom = Math.max(bottom, d.y + pad);
  }
  return { left, top, right, bottom };
}

export type HintStage = 'grab' | 'fire' | null;

/** Which control the painted hand points at: the gun until it has been dragged, then FIRE until it has been pressed. Never to a mouse or once something is bought. */
export function hintStage(f: {
  readonly finger: boolean;
  readonly bought: boolean;
  readonly grabUsed: boolean;
  readonly firePressed: boolean;
}): HintStage {
  if (!f.finger || f.bought) return null;
  if (!f.grabUsed) return 'grab';
  return f.firePressed ? null : 'fire';
}

/** True when the hand is on screen at `now`: it comes after `first`, stays `show`, rests `rest`, and repeats. */
export function hintVisible(now: number, first: number, show: number, rest: number): boolean {
  if (now < first) return false;
  return (now - first) % (show + rest) < show;
}

/** True when a landing at `at` is on or next to a target (a hit), else it fell short or long (a miss). */
export function isHitLanding(at: Pt, targets: readonly Disc[]): boolean {
  return targets.some((t) => Math.hypot(at.x - t.x, at.y - t.y) <= t.r + HIT_SLACK_PX);
}

/** A rectangle in logical px. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** True when two rectangles share any area. */
export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** The Poki pill's rectangle in logical px for a view `logicalWidth` across shown `cssWidth` across. */
export function pokiPill(
  left: number,
  top: number,
  logicalWidth: number,
  cssWidth: number,
  pill: { readonly width: number; readonly height: number },
): Rect {
  const scale = logicalWidth / Math.max(1, cssWidth);
  return { x: left, y: top, width: pill.width * scale, height: pill.height * scale };
}
