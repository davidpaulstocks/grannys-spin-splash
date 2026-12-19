/**
 * The pictures of the ride strip's animals (see RideStrip): a rescued animal in colour, a caged one
 * as a flat grey silhouette cut from its own picture with a tiny padlock and a gentle wobble, a
 * generic baked silhouette when its picture is not loaded, and the hop and sparkle of a newly
 * rescued one. Nothing here runs per frame; the wobble is one tween.
 */

import Phaser from 'phaser';

import { BANDLEADERS } from '../../../entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { BAKED_SCALE, addBaked } from '../../../utils/bake';
import { loadPictures } from '../../../utils/onDemandArt';
import { EASE } from '../../../utils/tween';
import { COMPLETE_ART, SILHOUETTES } from './completeArt';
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

  /** A generic grey silhouette for a place whose animal is not shown (or not yet fetched). */
  generic(slot: StripSlot, x: number): Phaser.GameObjects.Image {
    const kind = MAP_PLACES.findIndex((p) => p.id === slot.placeId) % SILHOUETTES;
    return addBaked(this._scene, COMPLETE_ART.silhouette(kind))
      .setPosition(x, this._y)
      .setAlpha(slot.alpha)
      .setScale(BAKED_SCALE * this.scaled(STRIP.silhouetteShare, 56))
      .setDepth(COMPLETE_DEPTH.strip + 1);
  }

  /**
   * The animal of a place, in full colour or (`caged`) a flat grey silhouette tinted from its own
   * picture; a generic silhouette while the picture has not arrived.
   */
  animal(
    placeId: string,
    x: number,
    share: number,
    caged: boolean,
    knownSlot?: StripSlot,
  ): Phaser.GameObjects.Image {
    const def = BANDLEADERS.find((b) => b.worldId === placeId);
    const depth = COMPLETE_DEPTH.strip + 1;
    if (!def || !this._scene.textures.exists(def.spriteKey)) {
      const slot = knownSlot;
      return this.generic(
        slot ?? { number: 0, placeId, state: 'sketch', alpha: 1, milestone: false },
        x,
      );
    }
    const image = this._scene.add.image(x, this._y, def.spriteKey).setDepth(depth);
    const size = this._slot * share;
    image.setScale(size / Math.max(image.width, image.height));
    if (caged) image.setTintFill(STRIP.silhouetteTint).setAlpha(0.9);
    return image;
  }

  lock(x: number): Phaser.GameObjects.Image {
    return addBaked(this._scene, COMPLETE_ART.padlock)
      .setPosition(x + this._slot * 0.24, this._y + this._slot * 0.26)
      .setScale(BAKED_SCALE * this.scaled(STRIP.lockShare, 32))
      .setDepth(COMPLETE_DEPTH.strip + 2);
  }

  wobble(image: Phaser.GameObjects.Image): void {
    this._scene.tweens.add({
      targets: image,
      angle: { from: -STRIP.wobbleDeg, to: STRIP.wobbleDeg },
      duration: STRIP.wobbleMs,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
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
