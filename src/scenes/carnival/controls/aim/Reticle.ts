/**
 * The landing reticle: where the shot will land. A thin crisp ring with four ticks and a centre dot
 * over a soft glow in the launcher's colour; it closes in as the pull charges (the power can be seen),
 * breathes gently, and turns gold at a perfect pull. A shot that splashes also shows its splash's true
 * size as a faint dashed circle. Four pooled pictures, re-textured only when the size changes bucket.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { COLOUR } from '../../../../utils/colour';
import { AIM_LOOK } from './aimLook.data';
import { AIM_DOT, AIM_GLOW, bakeAimBasics, dashedPic, glowScale, reticlePic } from './aimArt';
import { coreRadius, rampColour, reticlePulse } from './aimLookRules';

/** What one frame of the reticle shows. */
export interface ReticleFrame {
  x: number;
  y: number;
  /** 0..1, and whether the pull is ready (a perfect pull). */
  power: number;
  ready: boolean;
  /** The launcher's colour. */
  tint: number;
  /** The path reaches something. */
  hot: boolean;
  /** The splash's radius, px (0: no splash zone). */
  splash: number;
  alpha: number;
  ms: number;
}

export class Reticle {
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _zone: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _dot: Phaser.GameObjects.Image;
  private readonly _dotScale: number;
  /** The reticle's current ring radius, px (the arc's beads stop short of it). */
  radius: number = AIM_LOOK.coreMaxPx;

  constructor(
    private readonly _scene: Phaser.Scene,
    depth: number,
  ) {
    this._dotScale = bakeAimBasics(_scene).dot;
    const add = (key: string, d: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(d).setVisible(false);
    this._glow = add(AIM_GLOW, depth - 0.2).setBlendMode(Phaser.BlendModes.ADD);
    this._zone = add(reticlePic(_scene, AIM_LOOK.coreMaxPx).key, depth - 0.1);
    this._ring = add(reticlePic(_scene, AIM_LOOK.coreMaxPx).key, depth);
    this._dot = add(AIM_DOT, depth + 0.1).setScale(this._dotScale);
  }

  show(f: ReticleFrame): void {
    const colour = rampColour(f.power, f.tint, f.ready);
    const breath = LOW_POWER ? 1 : reticlePulse(f.ms, f.ready);
    const r = coreRadius(f.power) * breath;
    this.radius = r;
    const ring = reticlePic(this._scene, r);
    this._ring
      .setTexture(ring.key)
      .setScale(ring.scale)
      .setPosition(f.x, f.y)
      .setTint(colour)
      .setAlpha(f.alpha)
      .setVisible(true);
    this._dot
      .setPosition(f.x, f.y)
      .setTint(f.hot || f.ready ? COLOUR.sunnyGold : colour)
      .setAlpha(f.alpha)
      .setVisible(true);
    this._glow
      .setVisible(true)
      .setPosition(f.x, f.y)
      .setScale(glowScale(r * AIM_LOOK.glowShare))
      .setTint(colour)
      .setAlpha(AIM_LOOK.glowAlpha * f.alpha * (f.ready ? 1.4 : 1));
    const zoneOn = f.splash > r * 1.15;
    this._zone.setVisible(zoneOn);
    if (zoneOn) {
      const z = dashedPic(this._scene, f.splash, AIM_LOOK.zoneDashes);
      this._zone
        .setTexture(z.key)
        .setScale(z.scale)
        .setPosition(f.x, f.y)
        .setRotation(LOW_POWER ? 0 : f.ms * 0.0003)
        .setTint(colour)
        .setAlpha(AIM_LOOK.zoneAlpha * f.alpha);
    }
  }

  hide(): void {
    for (const i of [this._glow, this._zone, this._ring, this._dot]) i.setVisible(false);
  }

  /** Only the splash's dashed zone (a locked aim during a power shot: the brackets are the mark). */
  zoneOnly(f: ReticleFrame): void {
    this.hide();
    this.show(f);
    for (const i of [this._glow, this._ring, this._dot]) i.setVisible(false);
  }

  destroy(): void {
    for (const i of [this._glow, this._zone, this._ring, this._dot]) i.destroy();
  }
}
