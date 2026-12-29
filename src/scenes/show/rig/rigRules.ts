/** The barrel view's maths (pure, unit-tested): which picture, how big, how it turns, where the muzzle is. */

import type { GunRarity } from '../../../entities/gun/gun.types';

export type RigKind = 'pistol' | 'soaker' | 'cannon';

/** Which hands-and-blaster picture a blaster is shown with, by its rarity. */
export function rigKindFor(rarity: GunRarity): RigKind {
  if (rarity === 'common') return 'pistol';
  if (rarity === 'rare' || rarity === 'epic') return 'soaker';
  return 'cannon';
}

/** The rig stands this share of the view's height (sideways) and of a shorter share upright. */
export const RIG_HEIGHT_SHARE = 0.42;
export const RIG_HEIGHT_SHARE_UPRIGHT = 0.32;
/** The barrel turns this share of the way toward the aim, and never past this many radians. */
export const RIG_TURN_SHARE = 1;
export const RIG_MAX_TURN = 1.05;
/** The rig slides sideways this share of the aim's offset (up to this many px) so it can reach round to the sides. */
export const RIG_SLIDE_SHARE = 0.35;
export const RIG_SLIDE_MAX_PX = 260;

/** Where the rig's pivot stands for an aim `dx` right of the screen's centre. */
export function rigSlide(dx: number): number {
  return Math.max(-RIG_SLIDE_MAX_PX, Math.min(RIG_SLIDE_MAX_PX, dx * RIG_SLIDE_SHARE));
}
/** The barrel's end keeps at least this share of the picture's width between it and the screen's side. */
export const RIG_EDGE_SHARE = 0.36;

/** How far to move the rig in (px, signed) so its muzzle at `x` keeps clear of both sides of the view: 0 while it does. */
export function keepIn(x: number, left: number, right: number, width: number): number {
  const room = Math.min(width * RIG_EDGE_SHARE, (right - left) / 4);
  return Math.max(0, left + room - x) + Math.min(0, right - room - x);
}
/** A blast kicks the rig back this many px along the barrel; it settles by this much each frame. */
export const RIG_KICK_PX = 22;
export const RIG_KICK_SETTLE = 0.8;

/**
 * The turn of the barrel toward an aim point `dx` right of and `dy` above the pivot (screen px): `share`
 * of the way, never past `max` radians (a big launcher takes less of it, `CLASS_MOTION`).
 */
export function rigTurn(
  dx: number,
  dy: number,
  share: number = RIG_TURN_SHARE,
  max: number = RIG_MAX_TURN,
): number {
  const toward = Math.atan2(dx, Math.max(1, dy));
  return Math.max(-max, Math.min(max, toward * share));
}

/** A barrel aimed at something near is drawn shorter (perspective), to this share of its height at the least. */
export const RIG_MIN_FORESHORTEN = 0.55;

/** The muzzle in screen space: the picture's muzzle point (fractions of its size) turned about the bottom-centre pivot. */
export function muzzlePoint(
  pivot: { readonly x: number; readonly y: number },
  width: number,
  height: number,
  muzzle: { readonly x: number; readonly y: number },
  turn: number,
  kick = 0,
): { x: number; y: number } {
  const lx = (muzzle.x - 0.5) * width;
  const ly = (muzzle.y - 1) * height + kick;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  return { x: pivot.x + lx * cos - ly * sin, y: pivot.y + lx * sin + ly * cos };
}

/** The rig stands this far up from the bottom edge (negative: its sleeves run off the screen). Upright is the reference feel. */
export const RIG_LIFT_PX = -36;
/**
 * On a wide, short screen the rig sinks lower, so its barrel tip stays well below the wall's bottom
 * row and the floor between shooter and target reads as distance (owner, 2026-12-18: the targets
 * "feel really close" on desktop).
 */
export const RIG_LIFT_PX_WIDE = -96;
/** The muzzle is at the very top of each picture (a share of its height from the top). */
export const RIG_MUZZLE_Y = 0.02;

/** How far the rig's pivot stands below the view's bottom edge, px (negative lift), for the view's shape. */
export function rigLift(portrait: boolean): number {
  return portrait ? RIG_LIFT_PX : RIG_LIFT_PX_WIDE;
}

/** Where the muzzle is, screen y, with the barrel straight up and at full length, for a view `viewHeight` tall ending at `viewBottom`. */
export function restMuzzleY(viewBottom: number, viewHeight: number, portrait: boolean): number {
  const height = viewHeight * (portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE);
  return viewBottom - rigLift(portrait) - height * (1 - RIG_MUZZLE_Y);
}

/** Live tuning of the rear view: the Concert makes the gun taller on a finger (the gun is the hero). 1 is the Show's size. */
export const rigTuning = { boost: 1 };
