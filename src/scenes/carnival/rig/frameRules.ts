/**
 * A launcher painted as three frames (empty at rest, drawn to full tension, just released), none with a band or
 * a projectile: the pure rules of which frame shows when, how they cross, and where the band is tied between them.
 */

import type { ArmParts } from './armSwingRules';
import { CUP_FILL, CUP_MIN } from '../launchers/art/newArtLook.data';

export type FrameId = 'a' | 'b' | 'c';
/** Where the band is tied in a frame: [leftX, leftY, rightX, rightY] as shares of the picture. */
export type Ties = readonly [number, number, number, number];
/** A point of the picture, [x, y] as shares of it. */
export type Seat = readonly [number, number];

/**
 * A launcher painted as three frames: where each frame's band is tied, and the room above the rest
 * frame. The new art (launchers/art/newArtRules.ts) also says where its pictures are, which frames it
 * has above the rest frame, and where its shot leaves the picture as the frames cross.
 */
export interface LauncherStates {
  readonly gunId: string;
  /** Room above the rest frame's own top, as a share of the picture's height. */
  readonly top: number;
  /** The band's ties in frames a, b and c; null for a launcher with no band. */
  readonly ties: readonly [Ties, Ties, Ties] | null;
  /** A frame's texture key and path (absent: the old frames', `launcherFrame`). */
  readonly pic?: (frame: FrameId) => { key: string; path: string };
  /** The frames painted above the rest frame (absent: b and c). */
  readonly upper?: readonly FrameId[];
  /** Where the shot leaves the picture at blends `drawn` and `released` (absent: the old fixed muzzle). */
  readonly muzzle?: (drawn: number, released: number) => Seat;
  /** A giant's tiny Granny at the controls: her point and her height against the launcher's (absent: hands hold it). */
  readonly granny?: { readonly at: Seat; readonly share: number };
  /** A two-part rig: its arm and its body, far arm and near arm pictures (absent: the frames cross whole). */
  readonly parts?: { readonly arm: ArmParts; readonly pics: readonly [RigPic, RigPic, RigPic] };
  /** The width of its cup, nozzle or muzzle in the rest frame, as a share of the picture's (absent: not measured). */
  readonly cup?: number;
}

/** A rig picture to fetch and draw: its texture key and path. */
export interface RigPic {
  readonly key: string;
  readonly path: string;
}

export const FRAMES = {
  /** The drawn frame comes in once the eased pull passes `drawnOn`, and goes again under `drawnOff`. */
  drawnOn: 0.4,
  drawnOff: 0.26,
  /** It takes this long to come or go, ms: a flex, not a slide show. */
  drawnFadeMs: 90,
  /** The released frame shows whole for this long after a shot, then gives way to the rest frame over `releaseFadeMs`. */
  releaseHoldMs: 120,
  releaseFadeMs: 140,
  /** The slack band's pouch hangs this far behind the line between its ties, px, and never nearer the muzzle than `restMinPx`. */
  restSagPx: 12,
  restMinPx: 26,
} as const;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** The texture key and path of one frame of a launcher. */
export function launcherFrame(gunId: string, frame: FrameId): { key: string; path: string } {
  return {
    key: `launcher_${gunId}_${frame}`,
    path: `sprites/rig/launchers/${gunId}_${frame}.webp`,
  };
}

/** Whether the drawn frame is wanted at an eased pull `shown`, given how far it is in already (it does not flicker at the edge). */
export function drawnWanted(shown: number, drawn: number): boolean {
  return clamp01(shown) >= (drawn > 0.5 ? FRAMES.drawnOff : FRAMES.drawnOn);
}

/** `v` moved toward `target` (0 or 1) by `dtMs` of a fade that takes `fadeMs` end to end. */
export function approach(v: number, target: number, dtMs: number, fadeMs: number): number {
  const step = Math.max(0, dtMs) / Math.max(1, fadeMs);
  return v < target ? Math.min(target, v + step) : Math.max(target, v - step);
}

/** How much of the released frame shows `ms` after a shot: whole, then fading, then gone. */
export function releasedBlend(ms: number): number {
  if (!(ms >= 0)) return 0;
  return clamp01(1 - (ms - FRAMES.releaseHoldMs) / FRAMES.releaseFadeMs);
}

/**
 * The alphas of the three frames, stacked rest under drawn under released, for blends `drawn` and
 * `released` (0 to 1): an upper frame comes fully in over the lower one before the lower one goes, so
 * the launcher is never see-through in the middle of a change.
 */
export function frameAlphas(drawn: number, released: number): readonly [number, number, number] {
  const d = clamp01(drawn);
  const r = clamp01(released);
  return [clamp01(2 * (1 - Math.max(d, r))), clamp01(2 * d) * clamp01(2 * (1 - r)), clamp01(2 * r)];
}

/** The band's ties between the frames: the rest frame's, moved toward the drawn frame's and then the released frame's. */
export function blendTies(a: Ties, b: Ties, c: Ties, drawn: number, released: number): Ties {
  const d = clamp01(drawn);
  const r = clamp01(released);
  const at = (i: 0 | 1 | 2 | 3): number => {
    const ab = a[i] + (b[i] - a[i]) * d;
    return ab + (c[i] - ab) * r;
  };
  return [at(0), at(1), at(2), at(3)];
}

/**
 * How far behind the muzzle the slack band's pouch hangs, px: a little behind the line between the ties
 * (`tieDepthPx` behind the muzzle: far on a crossbow, whose limbs sit low), never nearer than the pull's own start.
 */
export function restBack(tieDepthPx: number): number {
  return Math.max(
    FRAMES.restMinPx,
    (Number.isFinite(tieDepthPx) ? tieDepthPx : 0) + FRAMES.restSagPx,
  );
}

interface Pt {
  x: number;
  y: number;
}

/**
 * The slack pouch of a band tied at `l` and `r` (screen points) on a launcher whose muzzle is at `m` and
 * which is turned `rot` (0 is straight up the screen): where it hangs, how far behind the muzzle that is,
 * and the way the launcher fires (the pouch opens that way).
 */
export function restPouch(
  l: Pt,
  r: Pt,
  m: Pt,
  rot: number,
): { rest: Pt; restPx: number; angle: number } {
  const back = { x: -Math.sin(rot), y: Math.cos(rot) };
  const depth = ((l.x + r.x) / 2 - m.x) * back.x + ((l.y + r.y) / 2 - m.y) * back.y;
  const restPx = restBack(depth);
  return {
    rest: { x: m.x + back.x * restPx, y: m.y + back.y * restPx },
    restPx,
    angle: rot - Math.PI / 2,
  };
}

/**
 * The most a seated shot's longest side may span, px, on a rig `width` px wide whose cup is `cup` of
 * its width (grown `grow` with a two-part rig's arm): `CUP_FILL` of the cup, never a cup under `CUP_MIN`.
 */
export function seatSpan(cup: number, width: number, grow = 1): number {
  return Math.max(cup, CUP_MIN) * width * CUP_FILL * grow;
}
