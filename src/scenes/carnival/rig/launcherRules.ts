/** Pure rules for the painted launchers: which blasters have one, and how the picture follows the pull. */

import { artIdOf } from '../launchers/catalogRules';
import { FULL_POSE, type PoseScale } from '../launchers/art/newArtLook.data';

import { launcherFrame, type Ties } from './frameRules';

/** How much shorter the picture is drawn at a full pull (the frame sinks toward the hands). */
export const PULL_SQUASH = 0.16;
/** How much wider it is drawn at a full pull (squash and stretch: the arms bow out). */
export const PULL_WIDEN = 0.07;
/** How far the picture is drawn back along its barrel at a full pull, px. */
export const PULL_BACK_PX = 40;
/** The picture's draw frame replaces the rest frame from this pull fraction. */
export const DRAW_FRAME_FROM = 0.5;

/** On a wide, short screen the rig already stands low: the pull sinks it only this share as far. */
export const WIDE_POSE_SHARE = 0.45;

/**
 * The look of the launcher at a pull fraction (0 rest, 1 full): `frame` is `rest` or `draw`; `share`
 * scales how far it sinks; `k` how strongly the code squashes, widens and draws back this picture
 * (a launcher painted in three frames shows the motion itself: `PAINTED_POSE`).
 */
export function launcherPose(
  fraction: number,
  share = 1,
  k: PoseScale = FULL_POSE,
): {
  frame: 'rest' | 'draw';
  squash: number;
  widen: number;
  backPx: number;
} {
  const f = Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0));
  // Eased out: the first part of the pull moves the picture most, so even a short pull shows.
  const e = 1 - (1 - f) * (1 - f);
  return {
    frame: f >= DRAW_FRAME_FROM ? 'draw' : 'rest',
    squash: 1 - PULL_SQUASH * e * share * k.squash,
    widen: 1 + PULL_WIDEN * e * k.widen,
    backPx: PULL_BACK_PX * e * share * k.back,
  };
}

/** A point of a painted launcher (fractions of the picture) or null: the two places its band is tied. */
export function launcherForks(
  gunId: string,
  table: Readonly<Record<string, readonly [number, number, number, number]>>,
): { l: { x: number; y: number }; r: { x: number; y: number } } | null {
  const f = table[artIdOf(gunId)];
  if (!f) return null;
  return { l: { x: f[0], y: f[1] }, r: { x: f[2], y: f[3] } };
}

/**
 * The launcher picture of a blaster, or null when it has none (the rear-view blaster is used instead).
 * A launcher painted as three frames (`states`: [headroom, muzzle]) gives its empty rest frame, with
 * `top`, the room above it as a share of the picture's height; one with only its loaded picture gives that.
 */
export function launcherArt(
  gunId: string,
  table: Readonly<Record<string, number>>,
  states: Readonly<Record<string, readonly [number, number]>> = {},
): { key: string; path: string; muzzleX: number; top?: number } | null {
  // A new launcher wears the pictures it borrows until its own are painted (`artId`).
  const art = artIdOf(gunId);
  const s = states[art];
  if (s) return { ...launcherFrame(art, 'a'), muzzleX: s[1], top: s[0] };
  const x = table[art];
  if (x === undefined) return null;
  return {
    key: `launcher_${art}`,
    path: `sprites/rig/launchers/${art}.webp`,
    muzzleX: x,
  };
}

/** The three frames of a launcher painted without its band (where each is tied, the room above), or null when it has one picture. */
export function launcherStates(
  gunId: string,
  states: Readonly<Record<string, readonly [number, number]>>,
  forks: Readonly<Record<'a' | 'b' | 'c', Readonly<Record<string, Ties>>>>,
): { gunId: string; top: number; ties: readonly [Ties, Ties, Ties] } | null {
  const art = artIdOf(gunId);
  const s = states[art];
  const a = forks.a[art];
  if (!s || !a) return null;
  return { gunId: art, top: s[0], ties: [a, forks.b[art] ?? a, forks.c[art] ?? a] };
}
