/**
 * The pictures of the ride strip's animals (see RideStrip): a rescued animal in colour, the
 * next place as a plain empty pulsing ring, later places as small dim dots (never a silhouette or a
 * padlock), and the hop and sparkle of a newly rescued animal. Nothing here runs per frame.
 */

import Phaser from 'phaser';

import { BANDLEADERS } from '../../../entities/bandleader/bandleader.data';
import { BAKED_SCALE, addBaked } from '../../../utils/bake';
import { loadPictures } from '../../../utils/onDemandArt';
import { EASE } from '../../../utils/tween';
import { COMPLETE_ART } from './completeArt';
import { COMPLETE_DEPTH, STRIP } from './complete.data';
import { animalsWanted, type StripSlot } from './completeRules';

export class StripAnimals {
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _y: number,
    private readonly _slot: number,
  ) {}

  /** Fetches only the pictures of the rescued, current and next places, then calls `then`. */
  fetch(slots: readonly StripSlot[], then: () => void): void {
    const wanted = animalsWanted(slots);
    const pictures = BANDLEADERS.filter((b) => wanted.includes(b.worldId)).map((b) => ({
      key: b.spriteKey,
      path: b.path,
    }));
    loadPictures(this._scene, pictures, then);
  }

  /** The scale (relative to a baked picture's own size) that makes it `share` of a slot wide. */
  scaled(share: number, drawn: number): number {
    return (this._slot * share) / drawn;
  }

  /** A plain gold dot for a rescued place whose animal picture has not arrived yet. */
  generic(x: number): Phaser.GameObjects.Image {
    return addBaked(this._scene, COMPLETE_ART.filledDot)
      .setPosition(x, this._y)
      .setScale(BAKED_SCALE * this.scaled(STRIP.ringShare, 68))
      .setDepth(COMPLETE_DEPTH.strip + 1);
  }

  /** The animal of a place in full colour (a plain dot while its picture has not arrived). */
  animal(placeId: string, x: number, share: number): Phaser.GameObjects.Image {
    const def = BANDLEADERS.find((b) => b.worldId === placeId);
    if (!def || !this._scene.textures.exists(def.spriteKey)) return this.generic(x);
    const image = this._scene.add
      .image(x, this._y, def.spriteKey)
      .setDepth(COMPLETE_DEPTH.strip + 1);
    image.setScale((this._slot * share) / Math.max(image.width, image.height));
    return image;
  }

  /** The next place: a plain empty ring (thin gold outline at a milestone) that pulses gently, with no picture in it. */
  emptyRing(slot: StripSlot, x: number): Phaser.GameObjects.Image {
    const ring = addBaked(this._scene, COMPLETE_ART.emptyRing(slot.milestone))
      .setPosition(x, this._y)
      .setScale(BAKED_SCALE * this.scaled(STRIP.ringShare, 68))
      .setDepth(COMPLETE_DEPTH.strip + 1);
    this._scene.tweens.add({
      targets: ring,
      scale: ring.scaleX * STRIP.pulseScale,
      duration: STRIP.pulseMs,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
    return ring;
  }

  /** A later place: a small plain dim dot (a thin gold outline at a milestone). */
  dot(slot: StripSlot, x: number): Phaser.GameObjects.Image {
    return addBaked(this._scene, COMPLETE_ART.dot(slot.milestone))
      .setPosition(x, this._y)
      .setAlpha(slot.alpha)
      .setScale(BAKED_SCALE * this.scaled(STRIP.dotShare * 2, 34))
      .setDepth(COMPLETE_DEPTH.strip + 1);
  }

  hop(image: Phaser.GameObjects.Image): void {
    this._scene.tweens.add({
      targets: image,
      y: image.y - this._slot * STRIP.hopShare,
      duration: STRIP.popMs / 2,
      ease: EASE.standardOut,
      yoyo: true,
    });
  }

  sparkle(x: number): void {
    for (let i = 0; i < STRIP.sparkles; i++) {
      const a = (i / STRIP.sparkles) * Math.PI * 2;
      const star = addBaked(this._scene, COMPLETE_ART.star)
        .setPosition(x, this._y)
        .setScale(BAKED_SCALE * this.scaled(0.28, 60))
        .setDepth(COMPLETE_DEPTH.strip + 3);
      this._scene.tweens.add({
        targets: star,
        x: x + Math.cos(a) * this._slot * STRIP.sparkleReach,
        y: this._y + Math.sin(a) * this._slot * STRIP.sparkleReach,
        alpha: 0,
        duration: STRIP.sparkleMs,
        ease: EASE.standardOut,
        onComplete: () => star.destroy(),
      });
    }
  }
}
