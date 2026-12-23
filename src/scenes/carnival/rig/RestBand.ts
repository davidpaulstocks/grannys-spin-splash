/**
 * The band of a launcher painted without one: it hangs slack between the launcher's ties with an empty
 * pouch whenever no pull and no whip is drawing it, so the band on screen is always the one that moves.
 */

import type Phaser from 'phaser';

import { CTL } from '../controls/controls.data';
import { CUP_SCALE, type Pt } from './bandArt';
import { BandLook } from './band/BandLook';
import { emptyCupAt } from './band/bandShape';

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
  private readonly _look: BandLook;

  constructor(private readonly _scene: Phaser.Scene) {
    this._look = new BandLook(_scene, CTL.dotDepth - 1);
  }

  /** One frame: the band from its ties to the pouch at `rest`, which opens along `angle`; hidden while a pull has the band. */
  draw(ties: readonly [Pt, Pt], rest: Pt, angle: number, alpha: number): void {
    const game = this._scene.game;
    const on = alpha > 0.02 && !(takenBy === game && takenAt === game.loop.frame);
    if (!on) return this._look.hide();
    const now = this._scene.time.now;
    const k = Math.sin((now / SWAY.ms) * Math.PI * 2) * SWAY.px;
    const at = { x: rest.x - Math.cos(angle) * k, y: rest.y - Math.sin(angle) * k };
    this._look.lay({
      ties,
      cup: emptyCupAt(at, angle, CUP_SCALE),
      angle,
      cupScale: CUP_SCALE,
      strain: 0,
      release: null,
      loaded: false,
      ms: now,
      alpha,
    });
  }

  destroy(): void {
    this._look.destroy();
  }
}
