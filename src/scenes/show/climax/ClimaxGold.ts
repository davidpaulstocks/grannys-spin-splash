/**
 * Every instrument turns gold for the climax: its pictures take a gold tint and a soft golden
 * glow breathes behind it on the beat. One glow picture per musician, made when the climax begins
 * and destroyed when it ends (none on a phone: the tint alone).
 */

import Phaser from 'phaser';

import { InstrumentMount } from '../../../entities/spinner/InstrumentMount';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { BAKED_SCALE } from '../../../utils/bake';
import { GOLD, GOLD_PALE } from './climax.data';
import { CLIMAX_ART, CLIMAX_GLOW_RADIUS } from './climaxArt';

/** The glow is this many radii of the instrument across, and breathes this much on the beat. */
const GLOW_RADII = 2.3;
const BREATH = 0.12;
const BREATH_HZ = 2;

export class ClimaxGold {
  private readonly _glows: { spinner: Spinner; image: Phaser.GameObjects.Image }[] = [];
  private _on = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _spinners: () => readonly Spinner[],
    private readonly _glow: boolean,
  ) {}

  /** The band turns gold. */
  on(): void {
    this._on = true;
    for (const spinner of this._spinners()) {
      this._tint(spinner, GOLD_PALE);
      if (!this._glow) continue;
      this._glows.push({
        spinner,
        image: this._scene.add
          .image(spinner.x, spinner.y, CLIMAX_ART.glow)
          .setDepth(spinner.depth + 0.5)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(GOLD),
      });
    }
  }

  /** The glows follow their instruments and breathe. */
  update(time: number): void {
    if (!this._on) return;
    const breath = 1 + BREATH * Math.sin((time / 1000) * BREATH_HZ * Math.PI * 2);
    for (const { spinner, image } of this._glows) {
      image
        .setPosition(spinner.x, spinner.y)
        .setScale(BAKED_SCALE * ((spinner.def.r * GLOW_RADII) / CLIMAX_GLOW_RADIUS) * breath);
    }
  }

  /** The band is its own colour again. */
  off(): void {
    if (!this._on) return;
    this._on = false;
    for (const spinner of this._spinners()) this._tint(spinner, null);
    for (const { image } of this._glows) image.destroy();
    this._glows.length = 0;
  }

  private _tint(spinner: Spinner, colour: number | null): void {
    for (const child of spinner.list) {
      if (child instanceof InstrumentMount) {
        if (colour === null) child.setDryness(0);
        else for (const part of child.list) this._tintImage(part, colour);
      } else if (child instanceof Phaser.GameObjects.Image && child.blendMode === 0) {
        if (colour === null) child.setTint(0xffffff);
        else child.setTint(colour);
      }
    }
  }

  private _tintImage(part: Phaser.GameObjects.GameObject, colour: number): void {
    if (part instanceof Phaser.GameObjects.Image) part.setTint(colour);
  }
}
