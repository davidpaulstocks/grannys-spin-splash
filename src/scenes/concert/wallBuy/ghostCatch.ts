/** The ghost seat's catch (pure, unit-tested): how it drifts, how generous a hit is, and what makes one perfect. */

import {
  CATCH_AX_SHARE,
  CATCH_AY_SHARE,
  CATCH_EASE_IN_MS,
  CATCH_EASE_OUT_MS,
  CATCH_EASY_SEATS,
  CATCH_FINGER_RADIUS,
  CATCH_FINGER_SPEED,
  CATCH_PHASE_Y,
  CATCH_RADIUS_EASY,
  CATCH_RADIUS_MIN,
  CATCH_RADIUS_STEP,
  CATCH_RATE_Y,
  CATCH_SPEED_EASY,
  CATCH_SPEED_MAX,
  CATCH_SPEED_PER_SEAT,
  CATCH_WINDOW_MS,
  PERFECT_BEAT_SHARE,
  PERFECT_BULLSEYE_SHARE,
  PERFECT_REFUND_SHARE,
} from './ghostCatch.data';

/** How one catch drifts. */
export interface CatchParams {
  readonly ax: number;
  readonly ay: number;
  /** Radians a second along each path. */
  readonly wx: number;
  readonly wy: number;
  /** The hit radius as a share of the ring's radius. */
  readonly radiusScale: number;
  readonly speed: number;
}

/** The speed of the catch for a player who has bought `bought` musicians so far, px a second. */
export function catchSpeed(bought: number, finger: boolean): number {
  const base = Math.min(
    CATCH_SPEED_MAX,
    CATCH_SPEED_EASY + CATCH_SPEED_PER_SEAT * Math.max(0, bought - CATCH_EASY_SEATS + 1),
  );
  return base * (finger ? CATCH_FINGER_SPEED : 1);
}

/** The hit radius share: big for the first two, a little smaller with each after, never under the least; a finger gets more. */
export function catchRadiusScale(bought: number, finger: boolean): number {
  const base = Math.max(
    CATCH_RADIUS_MIN,
    CATCH_RADIUS_EASY - CATCH_RADIUS_STEP * Math.max(0, bought - CATCH_EASY_SEATS + 1),
  );
  return base * (finger ? CATCH_FINGER_RADIUS : 1);
}

/** The drift of a ghost seat of ring radius `radius`, after `bought` musicians were bought. */
export function catchParams(bought: number, radius: number, finger: boolean): CatchParams {
  const ax = radius * CATCH_AX_SHARE;
  const ay = radius * CATCH_AY_SHARE;
  const speed = catchSpeed(bought, finger);
  return {
    ax,
    ay,
    wx: speed / ax,
    wy: (speed / ax) * CATCH_RATE_Y,
    radiusScale: catchRadiusScale(bought, finger),
    speed,
  };
}

/** True while the drift is on (`ms` since the unlock). */
export function catchOn(ms: number): boolean {
  return ms >= 0 && ms < CATCH_WINDOW_MS;
}

/** Where the drifting ghost is, relative to its place, `ms` after the unlock: it eases in, drifts, and eases home at the end. */
export function catchOffset(p: CatchParams, ms: number): { dx: number; dy: number } {
  if (!catchOn(ms)) return { dx: 0, dy: 0 };
  const t = ms / 1000;
  const ease = Math.min(1, ms / CATCH_EASE_IN_MS, (CATCH_WINDOW_MS - ms) / CATCH_EASE_OUT_MS);
  return {
    dx: p.ax * Math.sin(p.wx * t) * ease,
    dy: p.ay * Math.sin(p.wy * t + CATCH_PHASE_Y) * ease,
  };
}

/** A hit at distance `distPx` from the centre of a ring of `radius`, with the beat at `beatPhase` (0 to 1, 0 on the beat), is a perfect catch. */
export function isPerfectCatch(distPx: number, radius: number, beatPhase: number): boolean {
  const onBeat = beatPhase <= PERFECT_BEAT_SHARE || beatPhase >= 1 - PERFECT_BEAT_SHARE;
  return distPx <= radius * PERFECT_BULLSEYE_SHARE || onBeat;
}

/** Coins a perfect catch gives back (at least 1). */
export function perfectRefund(price: number): number {
  return Math.max(1, Math.round(price * PERFECT_REFUND_SHARE));
}
