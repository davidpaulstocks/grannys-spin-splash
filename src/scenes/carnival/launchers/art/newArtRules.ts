/**
 * The new launcher art as rules (pure, unit-tested in `tests/unit/newArtRules.test.ts`): which
 * launchers wear it, where its rig pictures are, where the shot sits as the rig's frames cross and
 * how the code moves a picture whose frames already show the motion. A launcher not in
 * `NEW_LAUNCHER_ART` keeps its old pictures and the old rules (`rig/launcherRules.ts`) untouched.
 */

import {
  hasNewArt,
  launcherAmmoKey,
  launcherAmmoPath,
  launcherCardKey,
  launcherCardPath,
  launcherHeroKey,
  launcherHeroPath,
  launcherRigKey,
  launcherRigPath,
  rowOf,
} from '../catalogRules';
import type { ScaleClass } from '../catalog.types';
import { SCALE_CLASSES, heldInHands } from '../scaleRules';
import type { ArmParts } from '../../rig/armSwingRules';
import type { FrameId, LauncherStates, RigPic, Seat } from '../../rig/frameRules';
import type { Keep } from '../../rig/restFit';
import { NEW_LAUNCHER_ART, type NewLauncherArt } from './newArt.data';
import {
  DART_FLOOR,
  FULL_POSE,
  GIANT_POSE,
  HIDE_BY_CLASS,
  PAINTED_POSE,
  PAINTED_WOBBLE,
  type PoseScale,
} from './newArtLook.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/** The new art of launcher `id`, or undefined while its own pictures are not in. */
export function newArtOf(
  id: string,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): NewLauncherArt | undefined {
  return hasNewArt(id, table) ? table[id] : undefined;
}

/** One new rig frame's texture key and path. */
export function newRigFrame(id: string, frame: FrameId): { key: string; path: string } {
  return { key: launcherRigKey(id, frame), path: launcherRigPath(id, frame) };
}

/** The rest frame of a launcher with new art, read as the rig reads a picture: its seat's x, its headroom. */
export function newRigRest(
  id: string,
  art: NewLauncherArt,
): { key: string; path: string; muzzleX: number; top: number } {
  return { ...newRigFrame(id, 'a'), muzzleX: art.seat[0], top: art.top };
}

/** The shot's seat as the frames cross: the rest frame's moved toward the drawn frame's, then toward the released frame's. */
export function blendSeat(
  seats: readonly [Seat, Seat, Seat],
  drawn: number,
  released: number,
): Seat {
  const d = clamp01(drawn);
  const r = clamp01(released);
  // Weighted this way the frames' own seats come back exactly at the ends.
  const at = (i: 0 | 1): number => {
    const ab = seats[0][i] * (1 - d) + seats[1][i] * d;
    return ab * (1 - r) + seats[2][i] * r;
  };
  return [at(0), at(1)];
}

/**
 * Where the shot leaves the picture at blends `drawn` and `released`: a launcher with a band keeps its
 * rest seat (the band carries the motion), one without carries the shot in its cup, so the seat
 * follows the frame on show.
 */
export function muzzleShare(art: NewLauncherArt, drawn: number, released: number): Seat {
  return art.ties ? art.seat : blendSeat(art.seats, drawn, released);
}

/**
 * How the code moves the picture with the pull (`scale`, its class): a machine with no hands on it barely
 * (its arm or its frames move); one held in hands barely squashed when its own frames show the motion.
 */
export function poseScaleOf(art: NewLauncherArt, scale: ScaleClass = 1): PoseScale {
  if (!heldInHands(scale)) return GIANT_POSE;
  return art.frames === 3 ? PAINTED_POSE : FULL_POSE;
}

/** What must stay in sight as the rig sinks (`rig/restFit.ts`): a giant's tiny Granny's feet, else the hands. */
export function restKeep(art: NewLauncherArt, scale: ScaleClass): Keep {
  const granny = tinyGrannyOf(art, scale);
  return granny ? { feet: granny.at[1] } : { hands: HIDE_BY_CLASS[scale] };
}

/** A two-part rig's arm (`rig/armSwingRules.ts`) and its three pictures, or null for a launcher without all of them. */
export function newArmParts(
  id: string,
  art: NewLauncherArt,
): { arm: ArmParts; pics: readonly [RigPic, RigPic, RigPic] } | null {
  const p = art.parts;
  if (!p?.pivot || !p.tips || !p.swing) return null;
  const pic = (part: 'body' | 'armfar' | 'armnear'): RigPic => ({
    key: launcherRigKey(id, part),
    path: launcherRigPath(id, part),
  });
  const arm: ArmParts = {
    pivot: p.pivot,
    armFar: p.armFar,
    armNear: p.armNear,
    tips: p.tips,
    swing: p.swing,
    aspect: art.aspect,
    seatFar: art.seats[0],
    seatNear: art.seats[1],
    mode: p.mode ?? 'turn',
  };
  return { arm, pics: [pic('body'), pic('armfar'), pic('armnear')] };
}

/** The rig's frames for launcher `id` with new art: its pictures, ties (none without a band), seats, headroom. */
export function newLauncherStates(id: string, art: NewLauncherArt): LauncherStates {
  const granny = tinyGrannyOf(art, rowOf(id)?.scale ?? 1);
  const parts = newArmParts(id, art);
  return {
    gunId: id,
    top: art.top,
    ties: art.ties,
    pic: (f) => newRigFrame(id, f),
    upper: art.frames === 3 ? ['b', 'c'] : [],
    muzzle: (drawn, released) => muzzleShare(art, drawn, released),
    ...(granny ? { granny } : {}),
    ...(parts ? { parts } : {}),
    ...(art.cup !== undefined ? { cup: art.cup } : {}),
  };
}

/**
 * A giant's tiny Granny (scale classes 5 and 6 are painted with no hands): where she stands on its
 * picture and how tall, as a share of the launcher's height (`SCALE_CLASSES[n].tinyGranny`); null for
 * a launcher held in hands, or a giant whose `granny` point is not named.
 */
export function tinyGrannyOf(
  art: NewLauncherArt,
  scale: ScaleClass,
): { at: Seat; share: number } | null {
  const share = SCALE_CLASSES[scale].tinyGranny;
  return art.granny && share > 0 ? { at: art.granny, share } : null;
}

/** The rig picture as laid on screen: its bottom-centre, size, turn, and the room above the launcher. */
export interface LaidPicture {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rotation: number;
  readonly top: number;
}

/**
 * Where the tiny Granny stands on screen for a rig laid as `rig`: her feet at point `at` of the
 * picture (turning and moving with it), `share` of the launcher's own height tall, leaning as it leans.
 */
export function tinyGrannyPlace(
  rig: LaidPicture,
  at: Seat,
  share: number,
): { x: number; y: number; height: number; rotation: number } {
  const lx = (at[0] - 0.5) * rig.width;
  const ly = (at[1] - 1) * rig.height;
  const c = Math.cos(rig.rotation);
  const s = Math.sin(rig.rotation);
  return {
    x: rig.x + lx * c - ly * s,
    y: rig.y + lx * s + ly * c,
    height: share * rig.height * (1 - rig.top),
    rotation: rig.rotation,
  };
}

/** A picture to fetch: its texture key and path. */
export interface Picture {
  readonly key: string;
  readonly path: string;
}

/** Launcher `id`'s painted projectile, or null (no new art, or no projectile cut). */
export function newArtAmmo(
  id: string,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): Picture | null {
  return newArtOf(id, table)?.ammo
    ? { key: launcherAmmoKey(id), path: launcherAmmoPath(id) }
    : null;
}

/** Launcher `id`'s card (`big`: its hero picture, the same painting larger), or null while its new art is not in. */
export function newArtCard(
  id: string,
  big = false,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): Picture | null {
  if (!newArtOf(id, table)) return null;
  return big
    ? { key: launcherHeroKey(id), path: launcherHeroPath(id) }
    : { key: launcherCardKey(id), path: launcherCardPath(id) };
}

/**
 * What launcher `id` needs in play beyond its rest frame (which every loader fetches through the rig's
 * picture): its drawn and released frames, a two-part rig's body and arms, and its projectile. Nothing
 * for a launcher without new art.
 */
export function newArtPlayExtras(
  id: string,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): Picture[] {
  const art = newArtOf(id, table);
  if (!art) return [];
  const out: Picture[] = art.frames === 3 ? [newRigFrame(id, 'b'), newRigFrame(id, 'c')] : [];
  const parts = newArmParts(id, art)?.pics ?? [];
  const ammo = newArtAmmo(id, table);
  return ammo ? [...out, ...parts, ammo] : [...out, ...parts];
}

/**
 * The body radius a painted projectile picture `wPx` by `hPx` stands for, in the units the bombs and
 * the pouch compare a baked body's radius with (`bakedScale` is the bake's density, BAKED_SCALE): sized
 * so its longest side spans what the baked body of shape reach `reach` spans, knot and all, but a thin
 * picture (a dart) at least `DART_FLOOR` body diameters across, so it is drawn bigger.
 */
export function paintedTexR(wPx: number, hPx: number, reach: number, bakedScale: number): number {
  const long = Math.max(1, wPx, hPx);
  const short = Math.max(1, Math.min(wPx, hPx));
  return bakedScale * Math.min(long / (2 * Math.max(0.1, reach)), short / (2 * DART_FLOOR));
}

/** A painted projectile's squash, stretch or rock: `PAINTED_WOBBLE` of the baked bomb's `value` away from `rest`. */
export function paintedWobble(value: number, rest: number): number {
  return rest + (value - rest) * PAINTED_WOBBLE;
}
