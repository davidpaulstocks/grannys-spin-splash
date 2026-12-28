/**
 * The pressure of the charge, told to the balloon in the pouch: it swells as the ring fills and throbs
 * at FULL, so what leaves at the release is the player's own balloon, huge (`ChargeHook` notes the
 * share, `SlingBand` swells its pouch picture each frame of a pull).
 */

import type Phaser from 'phaser';

import { BLAST_SALVO_ON, POUCH_SWELL as P } from './salvo.data';

let share = 0;

/** The share of a full charge now (0 with no pressure). */
export function notePressure(s: number): void {
  share = s;
}

/** How much bigger the pouch's balloon is at charge `s`, at scene time `now`. */
export function swellAt(s: number, now: number): number {
  if (s <= 0) return 1;
  const throb = s >= 1 ? P.throb * Math.sin(now * P.throbRate) : 0;
  return 1 + P.grow * Math.pow(s, P.ease) + throb;
}

/** Call once the pouch picture is laid out for this frame. */
export function swellPouch(img: Phaser.GameObjects.Image, now: number): void {
  if (!BLAST_SALVO_ON || share <= 0) return;
  const k = swellAt(share, now);
  img.setScale(img.scaleX * k, img.scaleY * k);
}
