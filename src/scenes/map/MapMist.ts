/**
 * The mist line: the limit of where Granny may walk, drawn as fog and not as an invisible wall. The
 * map is completely clear up to the line; from it the mist thickens in the journey's direction
 * (`mistRules.ts`): thin enough to see the first locked place and its padlock through, then deep,
 * and the deep level holds to the end of the map. One baked gradient strip and one solid filler, so
 * no seam shows. It moves on ahead of her when a place is restored. With every place restored
 * there is none.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../utils/colour';
import type { MapModel } from './mapModel';
import { MIST_BAND_PX, MIST_DEEP_ALPHA } from './mistRules';
import { MIST_ALONG_KEY, MIST_DOWN_KEY, MIST_SOLID_KEY } from './placeArtGradients';
import { journeyDirection } from './walkRules';

const MOVE_MS = 1100;

export class MapMist {
  private readonly _band: Phaser.GameObjects.Image;
  private readonly _deep: Phaser.GameObjects.Image;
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
      .setOrigin(0, 0)
      .setVisible(false);
    this._deep = _scene.add
      .image(0, 0, MIST_SOLID_KEY)
      .setTint(COLOUR.cloud)
      .setAlpha(MIST_DEEP_ALPHA)
      .setOrigin(0, 0)
      .setVisible(false);
    container.add([this._band, this._deep]);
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
      this._deep.setVisible(false);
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
    this._deep.destroy();
  }

  /** Lays the band from the line in the journey's direction, and the deep filler from its end to the map's end. */
  private _lay(): void {
    const at = this._line.v;
    const m = this._model;
    const dir = journeyDirection(m);
    // Where the gradient ends, and how far the deep mist then runs to the map's end.
    const bandEnd = at + dir * MIST_BAND_PX;
    const rest = Math.max(0, dir === 1 ? m.length - bandEnd : bandEnd);
    const bandStart = dir === 1 ? at : bandEnd;
    const restStart = dir === 1 ? bandEnd : 0;
    const flip = dir === -1;
    this._band.setVisible(true).setFlip(m.wide && flip, !m.wide && flip);
    this._deep.setVisible(rest > 0);
    if (m.wide) {
      this._band.setPosition(bandStart, 0).setDisplaySize(MIST_BAND_PX, m.thickness);
      this._deep.setPosition(restStart, 0).setDisplaySize(rest, m.thickness);
    } else {
      this._band.setPosition(0, bandStart).setDisplaySize(m.thickness, MIST_BAND_PX);
      this._deep.setPosition(0, restStart).setDisplaySize(m.thickness, rest);
    }
  }
}
