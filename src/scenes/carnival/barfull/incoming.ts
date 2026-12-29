/** The goal bar once it is full: it reads full, pulses, and its third padlock glows (no words). */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { BARFULL } from './barfull.data';
import { barIsFull, incomingPulse } from './barfullRules';
import type { Segment } from '../goalbar/goalbarRules';

/** The bar's segment, filled to the brim once the last mark is reached (it held just short of full until the boss). */
export function withFull(seg: Segment, progress: number, round: number): Segment {
  return barIsFull(progress, round) ? { ...seg, fill: 1 } : seg;
}

/** While the bar is full the whole bar swells and settles and the third padlock pulses gold (call after the bar's own scale is set). */
export function pulseIncoming(
  root: Phaser.GameObjects.Container,
  lock: Phaser.GameObjects.Image | undefined,
  progress: number,
  round: number,
  nowMs: number,
): void {
  if (!barIsFull(progress, round)) {
    lock?.clearTint();
    return;
  }
  const k = incomingPulse(nowMs);
  root.setScale(root.scaleX * (1 + BARFULL.barPulse * k), root.scaleY * (1 + BARFULL.barPulse * k));
  lock?.setTint(BARFULL.lockTint).setScale(BAKED_SCALE * (1 + BARFULL.lockPulse * k));
}
