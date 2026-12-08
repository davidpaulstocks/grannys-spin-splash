/**
 * The mist line: the limit of where Granny may walk, drawn as fog and not as an invisible wall. A
 * soft band lies across the map at the line, thickest on it and thinning to either side (one baked
 * strip, so no seam shows), so the way on reads as mist she cannot see through yet. It moves on
 * ahead of her when a place is restored. With every place restored there is none.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import type { MapModel } from './mapModel';
import { MIST_ALONG_KEY, MIST_DOWN_KEY } from './placeArtGradients';

/** The band is this many logical px across the line. */
const BAND_PX = 520;
const MOVE_MS = 1100;
const FOG_ALPHA = 0.95;

export class MapMist {
  private readonly _band: Phaser.GameObjects.Image;
  private readonly _line = { v: 0 };
  private _shown = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    container: Phaser.GameObjects.Container,
    private readonly _model: MapModel,
  ) {
    this._band = _scene.add
      .image(0, 0, _model.wide ? MIST_ALONG_KEY : MIST_DOWN_KEY)
      .setTint(COLOUR.cloud)
      .setAlpha(FOG_ALPHA)
      .setVisible(false);
    container.add(this._band);
  }

  /** Where the line is now along the scroll axis, or null with no mist. */
  get line(): number | null {
    return this._shown ? this._line.v : null;
  }

  /** Puts the line at `along` (null takes it away), gliding there if `animate`. */
  setLine(along: number | null, animate = false): void {
    this._scene.tweens.killTweensOf(this._line);
    if (along === null) {
      this._shown = false;
      this._band.setVisible(false);
      return;
    }
    if (!animate || !this._shown) {
      this._shown = true;
      this._line.v = along;
      this._lay();
      return;
    }
    this._scene.tweens.add({
      targets: this._line,
      v: along,
      duration: MOVE_MS,
      ease: 'Sine.InOut',
      onUpdate: () => this._lay(),
    });
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._line);
    this._band.destroy();
  }

  /** Lays the band across the map, centred on the line. */
  private _lay(): void {
    const at = this._line.v;
    const m = this._model;
    this._band.setVisible(true).setOrigin(0.5);
    if (m.wide) this._band.setPosition(at, m.thickness / 2).setDisplaySize(BAND_PX, m.thickness);
    else this._band.setPosition(m.thickness / 2, at).setDisplaySize(m.thickness, BAND_PX);
  }
}
