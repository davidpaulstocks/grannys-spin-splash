/**
 * The screen punch's pure rules (no DOM, no Phaser; unit-tested): which way it kicks, how overlapping
 * punches add up, the overscan that keeps the picture's edges off the page, the keyframes a layer is
 * given, and the limits on the flash and on the dim.
 */

import {
  DIM,
  FLASH_LIMIT,
  KICK_COURSE,
  PUNCH,
  type FlashSpec,
  type ZoomSpec,
} from './screenPunch.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly w: number;
  readonly h: number;
}

/** A layer's resting box, css px. */
export interface Box extends Size {
  readonly left: number;
  readonly top: number;
}

/** One kick or zoom under way. */
export interface Punch {
  /** How long ago it began, ms. */
  readonly age: number;
  readonly dir: Pt;
  readonly kickPx: number;
  readonly kickMs: number;
  readonly zoom?: ZoomSpec;
  /** What a zoom leans toward, css px from the picture's middle. */
  readonly toward: Pt;
}

/** Where the picture is: its middle moved by (x, y) css px, and its scale. */
export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

/** What a device and its player are given. */
export interface PunchAllowed {
  readonly move: boolean;
  readonly dim: boolean;
  /** How bright a flash is, 0 to 1. */
  readonly flash: number;
  readonly screenFlash: boolean;
}

/** `weak`: the slowest devices, which get the flash alone. `reduced`: less motion was asked for. */
export function punchAllowed(weak: boolean, reduced: boolean): PunchAllowed {
  return {
    move: !weak && !reduced,
    dim: !weak && !reduced,
    flash: reduced ? FLASH_LIMIT.reduced : 1,
    screenFlash: !reduced,
  };
}

/** The throw's direction as a unit vector; straight up the screen when there is none. */
export function throwDir(x: number, y: number): Pt {
  const len = Math.hypot(x, y);
  return Number.isFinite(len) && len > 1e-6 ? { x: x / len, y: y / len } : { x: 0, y: -1 };
}

/** How much of its kick is out at `share` of its time. */
export function kickAt(share: number): number {
  if (share <= 0 || share >= 1) return 0;
  const i = KICK_COURSE.findIndex((p) => p.at >= share);
  const b = KICK_COURSE[i];
  const a = KICK_COURSE[i - 1];
  if (!a || !b) return 0;
  return a.k + ((b.k - a.k) * (share - a.at)) / (b.at - a.at);
}

const smooth = (k: number): number => k * k * (3 - 2 * k);

/** How far in a zoom is `t` ms after it began. */
export function zoomAt(z: ZoomSpec, t: number): number {
  if (t <= 0) return 0;
  if (t < z.inMs) return z.by * (1 - (1 - t / z.inMs) ** 2);
  const out = t - z.inMs - z.holdMs;
  if (out <= 0) return z.by;
  return out >= z.outMs ? 0 : z.by * (1 - smooth(out / z.outMs));
}

/** How much longer a punch runs, ms. */
export function leftOf(p: Punch): number {
  const z = p.zoom ? p.zoom.inMs + p.zoom.holdMs + p.zoom.outMs : 0;
  return Math.max(0, Math.max(p.kickPx > 0 ? p.kickMs : 0, z) - p.age);
}

/** The punches `ms` older, without those that are over. */
export function aged(list: readonly Punch[], ms: number): Punch[] {
  return list.map((p) => ({ ...p, age: p.age + ms })).filter((p) => leftOf(p) > 0);
}

/**
 * The picture's pose `t` ms from now: the kicks added up and capped, the zooms the same, and the scale
 * raised until every edge of a picture of this size is off the screen's edge.
 */
export function poseAt(list: readonly Punch[], t: number, size: Size): Pose {
  let kx = 0;
  let ky = 0;
  let strongest = 0;
  let zoom = 0;
  let zx = 0;
  let zy = 0;
  for (const p of list) {
    const at = p.age + t;
    const k = p.kickMs > 0 ? kickAt(at / p.kickMs) * p.kickPx : 0;
    kx += p.dir.x * k;
    ky += p.dir.y * k;
    strongest = Math.max(strongest, Math.abs(k));
    if (!p.zoom) continue;
    const z = zoomAt(p.zoom, at);
    zoom += z;
    zx -= p.toward.x * z;
    zy -= p.toward.y * z;
  }
  const sum = Math.hypot(kx, ky);
  const cap = Math.min(PUNCH.maxPx, strongest * PUNCH.sumOver);
  const kCut = sum > cap ? cap / sum : 1;
  const zCut = zoom > PUNCH.maxZoom ? PUNCH.maxZoom / zoom : 1;
  const x = kx * kCut + zx * zCut;
  const y = ky * kCut + zy * zCut;
  return { x, y, scale: Math.max(1 + zoom * zCut, overscan(x, y, size)) };
}

/** The least scale at which a picture of this size, moved by (x, y), still covers its own place. */
export function overscan(x: number, y: number, size: Size): number {
  if ((x === 0 && y === 0) || size.w <= 0 || size.h <= 0) return 1;
  // The spare shrinks with the move, so the last of a kick settles without a step.
  const need = (v: number, side: number): number =>
    (Math.abs(v) + PUNCH.sparePx * Math.min(1, Math.abs(v))) / side;
  return 1 + 2 * Math.max(need(x, size.w), need(y, size.h));
}

/** The poses of everything under way, evenly spaced from now to rest, and how long that is. */
export function planPoses(list: readonly Punch[], size: Size): { ms: number; poses: Pose[] } {
  const ms = list.reduce((m, p) => Math.max(m, leftOf(p)), 0);
  if (ms <= 0) return { ms: 0, poses: [] };
  const n = Math.min(PUNCH.maxFrames, Math.max(2, Math.ceil(ms / PUNCH.sampleMs)));
  const poses = Array.from({ length: n + 1 }, (_, i) =>
    i === n ? { x: 0, y: 0, scale: 1 } : poseAt(list, (ms * i) / n, size),
  );
  return { ms, poses };
}

/**
 * The transform that takes a layer to `pose` with the rest of the picture: every layer scales about the
 * picture's middle, wherever its own middle is.
 */
export function layerTransform(pose: Pose, layer: Box, picture: Box): string {
  const off = pose.scale - 1;
  const cx = layer.left + layer.w / 2 - (picture.left + picture.w / 2);
  const cy = layer.top + layer.h / 2 - (picture.top + picture.h / 2);
  const x = pose.x + off * cx;
  const y = pose.y + off * cy;
  return `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0px) scale(${pose.scale.toFixed(5)})`;
}

/** Lets a small flash through unless one has just begun, and a whole-screen one only after a long gap. */
export class FlashLimiter {
  private _last = Number.NEGATIVE_INFINITY;
  private _screen = Number.NEGATIVE_INFINITY;

  /** The flash that may show at `now`: as asked, a small one in place of a screen one too soon, or none. */
  take(f: FlashSpec, now: number, screenOk: boolean): FlashSpec | null {
    const screen = f.size <= 0;
    if (screen && screenOk && now - this._screen >= FLASH_LIMIT.screenGapMs) {
      this._screen = this._last = now;
      return f;
    }
    if (now - this._last < FLASH_LIMIT.smallGapMs) return null;
    this._last = now;
    return screen ? { ...f, size: SMALL_INSTEAD } : f;
  }
}

/** The width of the small flash shown when a whole-screen one may not be. */
const SMALL_INSTEAD = 0.56;

/**
 * The dim's course: down for a moment after a kill, held down while kills keep coming, and not begun again
 * within a second of the last time, so it is a hush and never a flicker.
 */
export class DimGate {
  private _began = Number.NEGATIVE_INFINITY;
  private _until = Number.NEGATIVE_INFINITY;
  private _lastKill = Number.NEGATIVE_INFINITY;

  /** A kill at `now`: how long the dim is to stay down from now, ms, and whether it is down already; null to leave it. */
  take(now: number): { holdMs: number; down: boolean } | null {
    const gap = now - this._lastKill;
    this._lastKill = now;
    const hold = gap < DIM.streakMs ? DIM.streakMs : DIM.holdMs;
    const down = now < this._until;
    if (!down && now - this._began < DIM.startGapMs) return null;
    if (!down) this._began = now;
    this._until = Math.max(this._until, now + hold);
    return { holdMs: this._until - now, down };
  }
}
