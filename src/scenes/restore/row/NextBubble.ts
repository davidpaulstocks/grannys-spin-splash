/**
 * The "next" bubble: the next place's sad, caged bandleader, small in a thought bubble at the
 * stage's corner from the first frame, so the next want is always in view (law 6). It floats a
 * little and is baked, not a live shape. When the bus parks (it carries the same face at its
 * window) the bubble flies into the window and is gone.
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { BAKED_SCALE, addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { widthAtHeight } from '../../../utils/onDemandArt';
import { EASE } from '../../../utils/tween';
import { RESTORE_DEPTH } from '../restore.data';
import { BUBBLE, BUBBLE_KEY, MOTION } from './row.data';

export class NextBubble {
  private readonly _bubble: Phaser.GameObjects.Image;
  private _face: Phaser.GameObjects.Image | null = null;
  private _faceBase = 1;
  private _gone = false;
  private readonly _s = { x: 0, y: 0, scale: 1, alpha: 1 };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _placeId: string,
    at: { readonly x: number; readonly y: number },
  ) {
    const r = BUBBLE.diameter / 2;
    const big = BUBBLE.dotBig;
    const small = BUBBLE.dotSmall;
    // The bubble, and two thought dots trailing toward Granny (lower left).
    bakeGraphicsRect(_scene, BUBBLE_KEY, r + big * 3, r + big * 3, (g) => {
      const dots: readonly [number, number, number][] = [
        [-r - big, r + big * 1.2, big],
        [-r - big * 2.4, r + big * 2.4, small],
      ];
      for (const [x, y, rad] of dots) {
        g.fillStyle(COLOUR.ink, 1);
        g.fillCircle(x, y, rad + 2);
        g.fillStyle(COLOUR.cloud, 1);
        g.fillCircle(x, y, rad);
      }
      g.fillStyle(COLOUR.ink, 1);
      g.fillCircle(0, 0, r);
      g.fillStyle(COLOUR.cloud, 1);
      g.fillCircle(0, 0, r - 4);
    });
    this._bubble = addBaked(_scene, BUBBLE_KEY)
      .setDepth(RESTORE_DEPTH.leader)
      .setAlpha(BUBBLE.alpha);
    this._s.x = at.x;
    this._s.y = at.y;
    this._place();
    _scene.tweens.add({
      targets: this._s,
      y: at.y - BUBBLE.floatPx,
      duration: BUBBLE.floatMs,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  /** Puts the sad face in once its picture has arrived (safe to call every frame). */
  dress(): void {
    if (this._face || this._gone) return;
    const def = bandleaderFor(this._placeId);
    if (!def || !this._scene.textures.exists(def.sadKey)) return;
    const w = widthAtHeight(this._scene, def.sadKey, BUBBLE.faceHeight);
    this._face = this._scene.add
      .image(0, 0, def.sadKey)
      .setDisplaySize(w, BUBBLE.faceHeight)
      .setDepth(RESTORE_DEPTH.leader + 0.1);
    this._faceBase = this._face.scaleX;
    this._place();
  }

  /** True once the sad picture is in the bubble. */
  get dressed(): boolean {
    return this._face !== null;
  }

  /** The bus has parked with the same face at its window: the bubble flies there and goes. */
  flyTo(x: number, y: number): void {
    if (this._gone) return;
    this._gone = true;
    this._scene.tweens.killTweensOf(this._s);
    this._scene.tweens.add({
      targets: this._s,
      x,
      y,
      scale: 0.3,
      alpha: 0,
      duration: MOTION.bubbleRideMs,
      ease: EASE.standardIn,
      onUpdate: () => this._place(),
      onComplete: () => this._hide(),
    });
  }

  /** One frame. */
  update(): void {
    if (!this._gone) this._place();
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._s);
    this._bubble.destroy();
    this._face?.destroy();
    this._face = null;
  }

  private _place(): void {
    const { x, y, scale, alpha } = this._s;
    this._bubble
      .setPosition(x, y)
      .setScale(BAKED_SCALE * scale)
      .setAlpha(alpha * BUBBLE.alpha);
    this._face
      ?.setPosition(x, y)
      .setScale(this._faceBase * scale)
      .setAlpha(alpha);
  }

  private _hide(): void {
    this._bubble.setVisible(false);
    this._face?.setVisible(false);
  }
}
