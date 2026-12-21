/**
 * The cage a bandleader is locked in (pure, so it is unit-tested): how big it is, where the
 * creature stands inside it, which padlock goes with which act, and the paths a spark and the
 * final leap fly along. The cage is two painted layers (the back, then the creature standing on
 * its floor, then the front with the bars and the ring); `CAGE_FIT` (in bandleader.data.ts) says where the feet go.
 */

import { CAGE_FIT } from '../../entities/bandleader/bandleader.data';
import { ACT_COUNT } from './showRules';

export { CAGE_FIT };

/** The cage pictures' shape (286 x 360): width over height. */
export const CAGE_ASPECT = 286 / 360;
/** The tallest a cage stands, px, where there is room (the strip beside Granny may be lower). */
export const CAGE_HEIGHT = 190;
/** A padlock hangs this tall (a share of the cage's height), its centre this far down the cage and at these shares across it. */
export const PADLOCK_HEIGHT_SHARE = 0.17;
export const PADLOCK_ASPECT = 256 / 360;
export const PADLOCK_Y_SHARE = 0.8;
export const PADLOCK_X_SHARES: readonly number[] = [0.3, 0.5, 0.7];

/** The cage's timings, ms: the rattle and glints of the opening, a padlock's fall, a joyful hop, the burst and the leap. */
export const CAGE_RATTLE_MS = 70;
export const CAGE_GLINT_GAP_MS = 240;
export const CAGE_GLINT_MS = 360;
export const SPARK_FLIGHT_MS = 420;
export const PADLOCK_FALL_MS = 520;
export const PADLOCK_FALL_PX = 90;
export const CAGE_JOY_HOP_PX = 22;
export const CAGE_JOY_HOP_MS = 220;
export const CAGE_BURST_MS = 650;

/** True when a joy hop may start at `nowMs`: the last one (up and down, `busyUntilMs`) is over, so two never stack or snap each other. */
export function hopFree(nowMs: number, busyUntilMs: number): boolean {
  return nowMs >= busyUntilMs;
}
/** How long one joy hop lasts, ms (up and back down). */
export const CAGE_JOY_HOP_TOTAL_MS = CAGE_JOY_HOP_MS * 2;
export const LEAP_MS = 640;
/** How high the leap's arc rises above the straight line, px. */
export const LEAP_APEX_PX = 150;
/** A spark's path bows this far above the straight line from the star to the padlock, px. */
export const SPARK_LIFT_PX = 90;
/** The cage leans this many degrees as it rattles, and shakes this much on the beat once every lock has gone. */
export const RATTLE_DEG = 3;
/** The doors: how far each half slides (a share of the cage's width) and how see-through it ends. */
export const DOOR_SLIDE_SHARE = 0.3;
export const DOOR_ALPHA = 0.35;
export const BEAT_SHAKE_DEG = 2.2;

/** A point. */
export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** The padlock that goes with act `act` (0-based): the same number, left to right, as the stars in the HUD. */
export function padlockForAct(act: number): number {
  return Math.min(ACT_COUNT - 1, Math.max(0, Math.floor(act)));
}

/** The cage's size for a strip with `room` px of height: CAGE_HEIGHT, or the room, never under `min`. */
export function cageSize(
  room: number,
  min: number,
): { readonly width: number; readonly height: number } {
  const height = Math.max(min, Math.min(CAGE_HEIGHT, room));
  return { width: height * CAGE_ASPECT, height };
}

/** The tallest the creature may be inside a cage `cageW` x `cageH`, when its picture is `aspect` (width over height) wide. */
export function creatureFitHeight(cageW: number, cageH: number, aspect: number): number {
  const byHeight = CAGE_FIT.innerHeight * cageH;
  const byWidth = (CAGE_FIT.innerWidth * cageW) / Math.max(0.01, aspect);
  return Math.min(byHeight, byWidth);
}

/** Where the creature's feet are, for a cage whose bottom centre is at (x, footY). */
export function creatureFeet(x: number, footY: number, cageW: number, cageH: number): Pt {
  return {
    x: x + (CAGE_FIT.feetX - 0.5) * cageW,
    y: footY - (1 - CAGE_FIT.feetY) * cageH,
  };
}

/** Where padlock `i` hangs, relative to the cage's bottom centre (x right, y up is negative). */
export function padlockSpot(i: number, cageW: number, cageH: number): Pt {
  const across = PADLOCK_X_SHARES[Math.min(PADLOCK_X_SHARES.length - 1, Math.max(0, i))] ?? 0.5;
  return { x: (across - 0.5) * cageW, y: -(1 - PADLOCK_Y_SHARE) * cageH };
}

/** A point `t` (0 to 1) along a curve from `a` to `b` that bows `lift` px up from the straight line (quadratic). */
export function arcPoint(a: Pt, b: Pt, lift: number, t: number): Pt {
  const c = Math.min(1, Math.max(0, t));
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - lift * 2 };
  const u = 1 - c;
  return {
    x: u * u * a.x + 2 * u * c * mid.x + c * c * b.x,
    y: u * u * a.y + 2 * u * c * mid.y + c * c * b.y,
  };
}

/** A spark's place `t` along its way from the star to the padlock. */
export function sparkPoint(from: Pt, to: Pt, t: number): Pt {
  return arcPoint(from, to, SPARK_LIFT_PX, t);
}

/** The creature's place `t` along its leap from the cage to the middle of the stage: a big arc. */
export function leapPoint(from: Pt, to: Pt, t: number): Pt {
  return arcPoint(from, to, LEAP_APEX_PX, t);
}
