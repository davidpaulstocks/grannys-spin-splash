/** How a drag becomes an angle and a power, in units of the screen (pure, unit-tested): gentle sideways, a pull a thumb can make. */

import { CTL } from './controls.data';
import { feel } from '../pullfeel/depthFeelHook';

export interface PullLimits {
  /** The drag that does nothing, logical px. */
  readonly minPx: number;
  /** The drag that is full power, logical px. */
  readonly fullPx: number;
}

/** The limits for a view of `w` x `h` logical px, scaled by a launcher's `scale`: full power at about 43% of the shorter side. */
export function pullLimits(w: number, h: number, scale = 1): PullLimits {
  const side = Math.min(w, h);
  const f = feel();
  return {
    minPx: Math.max(f ? 16 : 24, side * (f?.deadFrac ?? CTL.pullDeadFrac)) * Math.min(1, scale),
    fullPx: Math.max(120, side * (f?.fullFrac ?? CTL.pullFullFrac) * scale),
  };
}

/**
 * The shot's direction (radians, screen angle) from the drag's backward vector (`dx` = anchor
 * minus finger). Straight up is a drag straight down; sideways offset beyond a small dead zone turns
 * the shot on a curve, so fine control sits near straight-up and the widest angle needs the edge of
 * the pull circle.  The widest angle needs a full sideways drag.
 */
export function shapedAngle(dx: number, fullPx: number): number {
  const dead = fullPx * CTL.angleDeadFrac;
  const side = Math.max(0, Math.abs(dx) - dead) / Math.max(1, fullPx - dead);
  const shaped = Math.pow(Math.min(1, side), CTL.angleCurve);
  const dev = CTL.maxAngleRad * shaped;
  return -Math.PI / 2 + Math.sign(dx) * dev;
}

/** One step of low-pass smoothing of a finger coordinate (`tauMs` ~ 45), so jitter does not swing the shot. */
export function smoothStep(prev: number, target: number, dtMs: number, tauMs: number): number {
  const k = 1 - Math.exp(-Math.max(0, dtMs) / Math.max(1, tauMs));
  return prev + (target - prev) * k;
}
