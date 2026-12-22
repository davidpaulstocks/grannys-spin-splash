/**
 * The band of a launcher painted without one: it hangs slack between the launcher's ties with an empty
 * pouch whenever no pull and no whip is drawing it, so the band on screen is always the one that moves.
 */

import type Phaser from 'phaser';

import { CTL } from '../controls/controls.data';
import {
  BAND_ART,
  CUP_SCALE,
  RUBBER,
  bakeBandArt,
  bandImage,
  layBands,
  layCup,
  type Pt,
} from './bandArt';

/** The slack pouch sways this far, px, once every this many ms: the launcher is held in two live hands. */
const SWAY = { px: 1.6, ms: 2600 };

let takenBy: Phaser.Game | null = null;
let takenAt = -1;

/** A pull or a whip is drawing the band this frame: the slack one steps aside (the controls run before the rig). */
export function takeBand(scene: Phaser.Scene): void {
  takenBy = scene.game;
  takenAt = scene.game.loop.frame;
}

export class RestBand {
  private readonly _bands: Phaser.GameObjects.Image[];
  private readonly _cup: Phaser.GameObjects.Image;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeBandArt(_scene);
    const d = CTL.dotDepth - 1;
    this._bands = [bandImage(_scene, BAND_ART.bar, d), bandImage(_scene, BAND_ART.bar, d)];
    this._cup = bandImage(_scene, BAND_ART.cup, d);
  }

  /** One frame: the band from its ties to the pouch at `rest`, which opens along `angle`; hidden while a pull has the band. */
  draw(ties: readonly [Pt, Pt], rest: Pt, angle: number, alpha: number): void {
    const game = this._scene.game;
    const on = alpha > 0.02 && !(takenBy === game && takenAt === game.loop.frame);
    for (const i of [...this._bands, this._cup]) i.setVisible(on).setAlpha(alpha);
    if (!on) return;
    const k = Math.sin((this._scene.time.now / SWAY.ms) * Math.PI * 2) * SWAY.px;
    const at = { x: rest.x - Math.cos(angle) * k, y: rest.y - Math.sin(angle) * k };
    layBands(this._bands, ties, at, RUBBER);
    layCup(this._cup, at, angle, CUP_SCALE);
  }

  destroy(): void {
    for (const i of [...this._bands, this._cup]) i.destroy();
  }
}
