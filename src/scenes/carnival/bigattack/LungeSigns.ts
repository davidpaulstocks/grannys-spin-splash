/** Everything a gold lunge puts on the stage: the glow and the two rings round him, his shadow and the arrow over Granny. One `hide` takes it all away. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CLEAR_ART, prepareClearArt, RING_R } from '../bossread2/clearArt';
import { ART } from '../carnivalArt';
import { playBottom } from '../playArea';
import { BIG_ART, bakeBigArt } from './bigAttackArt';
import { between, GOLD_LOOK, LUNGE_SIGN, type GoldNow } from './duelLungeRules';

type Img = Phaser.GameObjects.Image;

/** The glow is under his picture (10), the rings over it; the shadow and the arrow over the launcher's rig (40). */
const DEPTH = { glow: 9, ring: 13, shadow: 41, arrow: 61 } as const;
/** The baked glow's radius (`ART.glow`). */
const GLOW_R = 120;

export class LungeSigns {
  private readonly _glow: Img;
  private readonly _rim: Img;
  private readonly _close: Img;
  private readonly _shadow: Img;
  private readonly _arrow: Img;
  private readonly _all: readonly Img[];

  constructor(scene: Phaser.Scene) {
    bakeBigArt(scene);
    prepareClearArt(scene);
    const add = (key: string, depth: number): Img =>
      scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._glow = add(ART.glow, DEPTH.glow).setTint(COLOUR.sunnyGold);
    this._rim = add(CLEAR_ART.ring, DEPTH.ring);
    this._close = add(CLEAR_ART.ring, DEPTH.ring);
    this._shadow = add(BIG_ART.shadow, DEPTH.shadow);
    this._arrow = add(BIG_ART.arrow, DEPTH.arrow);
    this._all = [this._glow, this._rim, this._close, this._shadow, this._arrow];
  }

  /** One frame of the warning: `him` where he is now, `x` where he will come down. */
  show(g: GoldNow, him: { x: number; y: number; size: number }, x: number): void {
    const { glow, rim, close } = GOLD_LOOK;
    const r = him.size * (rim.size + rim.throb * g.pulse);
    this._glow
      .setVisible(true)
      .setPosition(him.x, him.y)
      .setAlpha(glow.alpha * g.on)
      .setScale((BAKED_SCALE * him.size * (glow.size + glow.throb * g.pulse)) / GLOW_R);
    this._rim
      .setVisible(true)
      .setPosition(him.x, him.y)
      .setAlpha(rim.alpha * g.on)
      .setScale((BAKED_SCALE * r) / RING_R);
    this._close
      .setVisible(true)
      .setPosition(him.x, him.y)
      .setAlpha(close.alpha * g.on)
      .setScale((BAKED_SCALE * r * g.close) / RING_R);
    const { shadow, arrow } = LUNGE_SIGN;
    this._shadow
      .setVisible(true)
      .setPosition(x, playBottom() + shadow.downPx)
      .setScale(BAKED_SCALE * between(shadow.scale, g.k))
      .setAlpha(between(shadow.alpha, g.k));
    this._arrow
      .setVisible(true)
      .setPosition(x, playBottom() - arrow.upPx - arrow.bobPx * g.pulse)
      .setScale(BAKED_SCALE * between(arrow.scale, g.k))
      .setAlpha(between(arrow.alpha, g.pulse));
  }

  /** How many are on screen (the debug read-out and the tests). */
  get showing(): number {
    return this._all.filter((o) => o.visible).length;
  }

  hide(): void {
    for (const o of this._all) o.setVisible(false);
  }

  destroy(): void {
    for (const o of this._all) o.destroy();
  }
}
