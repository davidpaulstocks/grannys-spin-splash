/**
 * The moving dotted trail from Granny to the next place: pooled baked dots that march along the
 * journey's road toward the place, shown whenever she is not standing at it. The dots themselves
 * are worked out by `trailRules.ts`; this only draws them.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import type { MapModel } from './mapModel';
import {
  TRAIL_MAX,
  buildJourneyPath,
  trailDots,
  type JourneyPath,
  type TrailView,
} from './trailRules';
import type { Point } from './mapRules';
import { DOT_KEY } from './placeArt';

const DOT_SCALE = 0.95;
const DOT_ALPHA = 0.95;

export class MapTrail {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _path: JourneyPath;

  constructor(
    scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    private readonly _model: MapModel,
  ) {
    this._path = buildJourneyPath(_model.places);
    for (let i = 0; i < TRAIL_MAX; i++) {
      const dot = scene.add
        .image(0, 0, DOT_KEY)
        .setVisible(false)
        .setScale(BAKED_SCALE * DOT_SCALE);
      this._dots.push(dot);
      parent.add(dot);
    }
  }

  /** Lays the dots for Granny at `feet` and the next place at index `placeIndex` (null or `hidden`: none). */
  update(
    timeMs: number,
    feet: Point,
    placeIndex: number | null,
    view: Pick<TrailView, 'from' | 'to'>,
    hidden: boolean,
  ): void {
    const dots =
      hidden || placeIndex === null || placeIndex < 0
        ? []
        : trailDots(this._path, feet, placeIndex, timeMs, { wide: this._model.wide, ...view });
    this._dots.forEach((image, i) => {
      const dot = dots[i];
      image.setVisible(dot !== undefined);
      if (!dot) return;
      image.setPosition(dot.x, dot.y).setAlpha(DOT_ALPHA * dot.fade);
    });
  }

  destroy(): void {
    for (const dot of this._dots) dot.destroy();
    this._dots.length = 0;
  }
}
