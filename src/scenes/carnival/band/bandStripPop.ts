/**
 * One face of the band strip, and the moment a musician freed at the last place loses its cage: the two
 * halves of the bars are flung off, the gold padlock jolts and smashes away in a spray of gold (it is
 * gone, never turned gold: owner, 2026-12-25), the face hops, a ring and (unless light) confetti burst
 * round it, with the album's stamp.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import type { CarnivalFx } from '../CarnivalFx';
import { winSound } from '../win/winSound';
import { STRIP_POP } from './bandStrip.data';

export interface Slot {
  readonly i: number;
  readonly box: Phaser.GameObjects.Container;
  readonly disc: Phaser.GameObjects.Image;
  readonly bars: readonly [Phaser.GameObjects.Image, Phaser.GameObjects.Image];
  readonly ring: Phaser.GameObjects.Image | null;
  readonly lock: Phaser.GameObjects.Image | null;
  pic: Phaser.GameObjects.Image | null;
  /** Behind bars now (a freed one stays caged until its pop). */
  caged: boolean;
  /** The hop's scale (1 at rest), set by its tween. */
  readonly hop: { s: number };
}

/** Frees `slot` from its cage, with a burst when it is on screen (`seen`); `light` drops the confetti. */
export function popCage(
  scene: Phaser.Scene,
  slot: Slot,
  fx: CarnivalFx | null,
  face: number,
  seen: boolean,
  light: boolean,
): void {
  slot.caged = false;
  smashLock(scene, slot, fx, face, seen);
  slot.ring?.setVisible(false);
  slot.bars.forEach((b, n) => {
    const side = n === 0 ? -1 : 1;
    scene.tweens.add({
      targets: b,
      x: side * STRIP_POP.barsFlyPx,
      y: -STRIP_POP.barsFlyPx * 0.5,
      angle: side * 50,
      alpha: 0,
      duration: STRIP_POP.barsMs,
      ease: 'Quad.Out',
    });
  });
  slot.hop.s = STRIP_POP.hopScale;
  scene.tweens.add({ targets: slot.hop, s: 1, duration: STRIP_POP.hopMs, ease: 'Back.Out' });
  if (!seen) return;
  const at = slot.box;
  fx?.ring(at.x, at.y, face / 60);
  if (!light) fx?.confetti(at.x, at.y, 14);
  winSound.stamp();
}

/** The captive's padlock jolts, then drops away spinning and fading, with gold shards where it was. */
function smashLock(
  scene: Phaser.Scene,
  slot: Slot,
  fx: CarnivalFx | null,
  face: number,
  seen: boolean,
): void {
  const lock = slot.lock;
  if (!lock) return;
  if (!seen) {
    lock.setVisible(false);
    return;
  }
  const s = lock.scale;
  scene.tweens.add({
    targets: lock,
    scale: s * STRIP_POP.lockJolt,
    duration: STRIP_POP.lockJoltMs,
    ease: 'Quad.Out',
    onComplete: () => {
      fx?.splash(slot.box.x + lock.x, slot.box.y + lock.y, STRIP_POP.lockShards, 0.8, COLOUR.sunnyGold);
      scene.tweens.add({
        targets: lock,
        y: lock.y + face * STRIP_POP.lockFall,
        angle: STRIP_POP.lockSpinDeg,
        scale: s * 0.6,
        alpha: 0,
        duration: STRIP_POP.lockFallMs,
        ease: 'Quad.In',
        onComplete: () => lock.setVisible(false),
      });
    },
  });
}
