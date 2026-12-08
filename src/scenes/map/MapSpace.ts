/**
 * Where things are, between the map's own space (logical px from its top-left corner) and the
 * screen: the map's container moves as the camera scrolls, and everything converts through it.
 */

import type Phaser from 'phaser';

import { view } from '../../utils/view';
import { along, type MapModel } from './mapModel';
import type { Point } from './mapRules';
import { mistLine } from './walkRules';

export class MapSpace {
  constructor(
    private readonly _model: MapModel,
    private readonly _container: Phaser.GameObjects.Container,
  ) {}

  /** Puts the map at this scroll: the container moves, the screen's own edge staying where it is. */
  place(offset: number): void {
    if (this._model.wide) this._container.setPosition(view.left - offset, view.top);
    else this._container.setPosition(view.left, view.top - offset);
  }

  /** A point on the screen as a point on the map. */
  toMap(worldX: number, worldY: number): Point {
    return { x: worldX - this._container.x, y: worldY - this._container.y };
  }

  /** A point on the map as a point on the screen. */
  toScreen(map: Point): Point {
    return { x: map.x + this._container.x, y: map.y + this._container.y };
  }

  /** A place's point on the map. */
  point(id: string | null): Point | null {
    return this._model.places.find((p) => p.id === id) ?? null;
  }

  /** The mist line along the scroll axis for the place it lies past (null: none). */
  mistAlong(placeId: string | null): number | null {
    const point = this.point(placeId);
    return point ? mistLine(this._model, along(this._model, point)) : null;
  }
}
