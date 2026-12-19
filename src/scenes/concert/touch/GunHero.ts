/**
 * Makes the gun the hero on a phone: every squirt kicks the blaster, flashes at the muzzle and
 * nudges the camera a couple of px the other way. The rear view stands taller while a finger plays.
 */

import type Phaser from 'phaser';

import { spawnSparks } from '../../../entities/waterParticle/splashVFX';
import { impactPoolFor } from '../../../entities/waterParticle/impactPool';
import { COLOUR } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { view } from '../../../utils/view';
import { rigTuning } from '../../show/rig/rigRules';
import type { ConcertKit } from '../concertKit.types';
import { MUZZLE_FLASH, SQUIRT_SHAKE, TOUCH_RIG_BOOST } from './touch.data';

/** Camera drift a squirt makes, px, opposite the aim. */
const NUDGE_PX = 3;

export class GunHero {
  constructor(private readonly _kit: ConcertKit) {}

  /** Taller (or back to normal) rear view. */
  setFinger(finger: boolean): void {
    rigTuning.boost = finger ? TOUCH_RIG_BOOST : 1;
  }

  /** One squirt: muzzle flash and sparks, a camera nudge opposite the aim and a short shake. */
  squirt(): void {
    const kit = this._kit;
    const scene: Phaser.Scene = kit.scene;
    const m = kit.gunSprite.getNozzleWorldPosition();
    spawnSparks(scene, m.x, m.y, COLOUR.sunnyGold);
    impactPoolFor(scene).play({
      kind: 'hit',
      shape: 'circle',
      size: MUZZLE_FLASH.radius,
      x: m.x,
      y: m.y,
      colour: 0xffffff,
      alpha: 0.9,
      depth: 45,
      to: { scale: MUZZLE_FLASH.growth },
      duration: MUZZLE_FLASH.ms,
      ease: EASE.standardOut,
    });
    const cam = scene.cameras.main;
    const dx = view.centreX - kit.fire.hand.x;
    const dy = view.bottom - kit.fire.hand.y;
    const len = Math.hypot(dx, dy) || 1;
    cam.shake(SQUIRT_SHAKE.ms, SQUIRT_SHAKE.intensity);
    const [sx, sy] = [cam.scrollX, cam.scrollY];
    scene.tweens.add({
      targets: cam,
      scrollX: sx - (dx / len) * NUDGE_PX,
      scrollY: sy - (dy / len) * NUDGE_PX,
      duration: 60,
      yoyo: true,
      ease: EASE.standardOut,
    });
  }

  destroy(): void {
    rigTuning.boost = 1;
  }
}
