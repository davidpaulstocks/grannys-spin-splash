/**
 * The shot in the sling's pouch or a launcher's cup, as last drawn (controls/SlingBand.ts notes it each
 * frame of a pull): a shot let go of just after starts its flight from that look and size (CarnivalFire,
 * BoltLook), and a two-part rig's held shot is drawn with it while it waits in the cup.
 */

import type Phaser from 'phaser';

import type { SeatedLook } from '../controls/fire.types';
import { LAUNCH_GROW } from './look.data';

/** The shot in the pouch or cup as last drawn. */
let lastSeen: SeatedLook | null = null;

/** Call once the pouch picture is laid out for this frame (at scene time `now`): a shot let go of now starts from it. */
export function notePouch(img: Phaser.GameObjects.Image, now: number): void {
  lastSeen = {
    key: img.texture.key,
    w: Math.abs(img.displayWidth),
    h: Math.abs(img.displayHeight),
    rotation: img.rotation,
    at: now,
  };
}

/** The shot in the pouch or cup as drawn just before `now` (a release), or undefined (a throw with no pull). */
export function takePouch(now: number): SeatedLook | undefined {
  const s = lastSeen;
  return s && now - s.at <= LAUNCH_GROW.freshMs ? s : undefined;
}
