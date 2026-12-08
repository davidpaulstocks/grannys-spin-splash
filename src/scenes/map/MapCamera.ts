/**
 * The map's camera: it follows Granny along the scroll axis (the same either way up, the tall map
 * scrolling up and down and the wide one left and right), keeping her about 45% of the way along
 * the window and leading a little in the direction she walks. It catches up smoothly and never
 * leaves the map and its padding. The container moves; nothing else knows about scrolling.
 */

import { along, type MapModel, type ScrollPad } from './mapModel';
import type { Point } from './mapRules';
import { cameraStep, cameraTarget, type WalkState } from './walkRules';

export class MapCamera {
  private _offset = 0;
  private _hold: number | null = null;

  constructor(
    private readonly _model: MapModel,
    private readonly _windowLength: number,
    private readonly _pad: ScrollPad,
    private readonly _onScroll: (offset: number) => void,
  ) {}

  /** How far the map is scrolled now. */
  get offset(): number {
    return this._offset;
  }

  /** The scroll range: from the start padding to the end padding. */
  get range(): { readonly min: number; readonly max: number } {
    return {
      min: -this._pad.start,
      max: Math.max(-this._pad.start, this._model.length - this._windowLength + this._pad.end),
    };
  }

  /** Jumps so Granny is where the camera wants her (the opening shot). */
  snapTo(feet: Point): void {
    this._set(cameraTarget(along(this._model, feet), this._windowLength, 0, 0, this.range));
  }

  /** Jumps to a scroll (kept in range). */
  jumpTo(offset: number): void {
    const { min, max } = this.range;
    this._set(Math.min(max, Math.max(min, offset)));
  }

  /** One frame: eases toward where she is, leading the way she walks. */
  follow(dtMs: number, walk: WalkState): void {
    const dirAlong = this._model.wide ? walk.dirX : walk.dirY;
    const target = cameraTarget(
      along(this._model, walk),
      this._windowLength,
      dirAlong,
      walk.ramp,
      this.range,
    );
    this._set(cameraStep(this._offset, this._hold ?? target, dtMs));
  }

  /** Holds the camera at a scroll (null lets it follow Granny again): it glides there. */
  glideTo(offset: number | null): void {
    this._hold =
      offset === null ? null : Math.min(this.range.max, Math.max(this.range.min, offset));
  }

  /** The scroll that puts a point at the window's middle (glideTo keeps it in range). */
  centreOn(point: Point): number {
    return along(this._model, point) - this._windowLength / 2;
  }

  private _set(offset: number): void {
    this._offset = offset;
    this._onScroll(offset);
  }
}
