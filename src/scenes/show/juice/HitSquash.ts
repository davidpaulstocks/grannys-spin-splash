/** Squash-and-stretch on an instrument's picture when water lands on it: a ~120 ms pulse. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { InstrumentMount } from '../../../entities/spinner/InstrumentMount';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { EASE } from '../../../utils/tween';

/** How much wider and shorter the picture gets, and how long it takes to settle, ms. */
export const HIT_SQUASH = 0.17;
export const HIT_SQUASH_MS = 120;
/** A strike's own bigger jump is running while squash is above this: leave it alone. */
const BUSY = 0.02;

/** Squashes `spinner`'s picture for a beat; a no-op on phones and while it is already moving. */
export function hitSquash(scene: Phaser.Scene, spinner: Spinner): void {
  if (LOW_POWER) return;
  for (const child of spinner.list) {
    if (!(child instanceof InstrumentMount) || child.squash > BUSY) continue;
    child.squash = HIT_SQUASH;
    scene.tweens.add({
      targets: child,
      squash: 0,
      duration: HIT_SQUASH_MS,
      ease: EASE.bouncy,
    });
  }
}
