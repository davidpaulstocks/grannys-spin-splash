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
} from '../catalogRules';
import type { FrameId, LauncherStates, Seat } from '../../rig/frameRules';
import { NEW_LAUNCHER_ART, type NewLauncherArt } from './newArt.data';
import {
  FULL_POSE,
  HIDE_MAX,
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

/** How the code moves the picture with the pull: barely when its own frames show the motion. */
export function poseScaleOf(art: NewLauncherArt): PoseScale {
  return art.frames === 3 ? PAINTED_POSE : FULL_POSE;
}

/**
 * How far below the screen's bottom edge the rig's pivot stands (negative px, as `rigLift`) for a
 * launcher of the new art `heightPx` tall: the usual `lift`, but never more than `HIDE_MAX` of its height.
 */
export function newArtLift(lift: number, heightPx: number): number {
  return Math.max(lift, -HIDE_MAX * Math.max(0, heightPx));
}

/** The rig's frames for launcher `id` with new art: its pictures, ties (none without a band), seats, headroom. */
export function newLauncherStates(id: string, art: NewLauncherArt): LauncherStates {
  return {
    gunId: id,
    top: art.top,
    ties: art.ties,
    pic: (f) => newRigFrame(id, f),
    upper: art.frames === 3 ? ['b', 'c'] : [],
    muzzle: (drawn, released) => muzzleShare(art, drawn, released),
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
 * picture): its drawn and released frames and its projectile. Nothing for a launcher without new art.
 */
export function newArtPlayExtras(
  id: string,
  table: Readonly<Record<string, NewLauncherArt>> = NEW_LAUNCHER_ART,
): Picture[] {
  const art = newArtOf(id, table);
  if (!art) return [];
  const out: Picture[] = art.frames === 3 ? [newRigFrame(id, 'b'), newRigFrame(id, 'c')] : [];
  const ammo = newArtAmmo(id, table);
  return ammo ? [...out, ammo] : out;
}

/**
 * The body radius a painted projectile picture of longest side `maxSidePx` stands for, in the units the
 * bombs and the pouch compare a baked body's radius with (`bakedScale` is the bake's density, BAKED_SCALE):
 * sized so the painted thing spans what the baked body of shape reach `reach` spans, knot and all.
 */
export function paintedTexR(maxSidePx: number, reach: number, bakedScale: number): number {
  return (bakedScale * Math.max(1, maxSidePx)) / (2 * Math.max(0.1, reach));
}

/** A painted projectile's squash, stretch or rock: `PAINTED_WOBBLE` of the baked bomb's `value` away from `rest`. */
export function paintedWobble(value: number, rest: number): number {
  return rest + (value - rest) * PAINTED_WOBBLE;
}
