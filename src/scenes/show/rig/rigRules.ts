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
/** A blast kicks the rig back this many px along the barrel; it settles by this much each frame. */
export const RIG_KICK_PX = 22;
export const RIG_KICK_SETTLE = 0.8;

/** The turn of the barrel toward an aim point `dx` right of and `dy` above the pivot (screen px). */
export function rigTurn(dx: number, dy: number): number {
  const toward = Math.atan2(dx, Math.max(1, dy));
  return Math.max(-RIG_MAX_TURN, Math.min(RIG_MAX_TURN, toward * RIG_TURN_SHARE));
}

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
