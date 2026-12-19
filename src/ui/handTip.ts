/** Where the painted hand's fingertip is on screen (pure, unit-tested). */

import { HAND_DISPLAY_HEIGHT, HAND_PIXELS, HAND_TIP } from './hand.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** How a hand picture is placed: its origin (a share of the picture), scale and rotation (radians). */
export interface HandPose {
  readonly origin: Pt;
  readonly scale: number;
  readonly rotation: number;
}

/** The picture's size on screen at scale 1, px. */
export function handSize(): { readonly width: number; readonly height: number } {
  const k = HAND_DISPLAY_HEIGHT / HAND_PIXELS.height;
  return { width: HAND_PIXELS.width * k, height: HAND_DISPLAY_HEIGHT };
}

/** The fingertip's place on screen when the picture's origin is put at `at`. */
export function fingertipAt(at: Pt, pose: HandPose): Pt {
  const size = handSize();
  const dx = (HAND_TIP.x - pose.origin.x) * size.width * pose.scale;
  const dy = (HAND_TIP.y - pose.origin.y) * size.height * pose.scale;
  const cos = Math.cos(pose.rotation);
  const sin = Math.sin(pose.rotation);
  return { x: at.x + dx * cos - dy * sin, y: at.y + dx * sin + dy * cos };
}

/** Where to put the picture's origin so its fingertip lands exactly on `target`. */
export function originFor(target: Pt, pose: HandPose): Pt {
  const tip = fingertipAt({ x: 0, y: 0 }, pose);
  return { x: target.x - tip.x, y: target.y - tip.y };
}
