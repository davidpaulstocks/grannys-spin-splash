/**
 * A thin bar that fills while something is about to happen by itself (the next show, the end
 * card going on): a Cloud track with an Ink outline and a Sunny Gold fill that grows left to
 * right over the time given. Baked once; only the fill's scale moves.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../utils/bake';
import { glassOn } from './glass/glassOn';
import { COLOUR } from '../utils/colour';

const TRACK_KEY = 'countdown-track';
const FILL_KEY = 'countdown-fill';
const BAR = { baseWidth: 200, height: 14, outline: 3 } as const;

export class CountdownBar {
  private readonly _track: Phaser.GameObjects.Image;
  private readonly _fill: Phaser.GameObjects.Image;
  private _fullScale = 1;

  /** A bar `width` px wide centred on (x, y). */
  constructor(
    private readonly _scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    depth: number,
  ) {
    const half = BAR.baseWidth / 2;
    bakeGraphicsRect(_scene, TRACK_KEY, half + BAR.outline, BAR.height / 2 + BAR.outline, (g) => {
      const glass = glassOn();
      g.fillStyle(glass ? 0xffffff : COLOUR.ink, glass ? 0.4 : 1);
      g.fillRoundedRect(
        -half - BAR.outline,
        -BAR.height / 2 - BAR.outline,
        BAR.baseWidth + BAR.outline * 2,
        BAR.height + BAR.outline * 2,
        BAR.height,
      );
      g.fillStyle(glass ? COLOUR.ink : COLOUR.cloud, glass ? 0.85 : 1);
      g.fillRoundedRect(-half, -BAR.height / 2, BAR.baseWidth, BAR.height, BAR.height / 2);
    });
    bakeGraphicsRect(_scene, FILL_KEY, half, BAR.height / 2, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1);
      g.fillRoundedRect(-half, -BAR.height / 2, BAR.baseWidth, BAR.height, BAR.height / 2);
    });
    const stretch = width / BAR.baseWidth;
    this._track = _scene.add
      .image(x, y, TRACK_KEY)
      .setScale(BAKED_SCALE * stretch, BAKED_SCALE)
      .setDepth(depth)
      .setVisible(false);
    this._fullScale = BAKED_SCALE * stretch;
    this._fill = _scene.add
      .image(x - width / 2, y, FILL_KEY)
      .setOrigin(0, 0.5)
      .setScale(0, BAKED_SCALE)
      .setDepth(depth + 1)
      .setVisible(false);
  }

  /** Shows the bar and fills it over `ms`. */
  start(ms: number): void {
    this._scene.tweens.killTweensOf(this._fill);
    this._track.setVisible(true);
    this._fill.setVisible(true).setScale(0, BAKED_SCALE);
    this._scene.tweens.add({ targets: this._fill, scaleX: this._fullScale, duration: ms });
  }

  /** Takes the bar away (the countdown is over or was cancelled). */
  stop(): void {
    this._scene.tweens.killTweensOf(this._fill);
    this._track.setVisible(false);
    this._fill.setVisible(false);
  }

  /** The bar's pictures, so a caller can destroy them with the rest of its screen. */
  get parts(): Phaser.GameObjects.GameObject[] {
    return [this._track, this._fill];
  }

  destroy(): void {
    this.stop();
    this._track.destroy();
    this._fill.destroy();
  }
}
