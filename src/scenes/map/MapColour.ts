/**
 * Colour returning to the map. The painted slices lie underneath; over each one sits a dry copy
 * (the same pencil sketch the Show makes of a backdrop, `show/sketchTexture.ts`) held in a
 * LOW-resolution render texture, and the soft baked blots (`show/BlotPool.ts`) are erased from it
 * around every restored place, so colour shows through. It is a faded wash, so low resolution is
 * right: each slice's layer is drawn at MAP_DRY_SCALE of its size and redrawn only when something
 * changed. A blot that straddles two slices is erased from both. A panel's layer is made when its
 * picture has loaded (`addPanel`). The slices may run left to right
 * or top to bottom: the layer reads the map model and does not care.
 */

import type Phaser from 'phaser';

import { waveBlots, type BlotSpec } from '../show/bloomRules';
import { bakeBlots } from '../show/blotArt';
import { BlotPool, redrawDryMask, removeBlotTextures } from '../show/BlotPool';
import { MAP_LOOK } from '../show/sketch';
import { addSketchTexture, type PictureSource } from '../show/sketchTexture';
import type { MapModel, MapSlice } from './mapModel';
import { PROMISE_REDRAWS_PER_S, promiseRadius, restoredRadius } from './mapRules';

/** Each slice's dry layer is drawn at this share of its logical size. */
export const MAP_DRY_SCALE = 0.3;
/** The most blots at once: every place, and a ring of colour. */
const MAX_BLOTS = 64;
/** A ring of colour around a place reaches this many times its blot's radius. */
const RING_REACH = 1.5;
const RING_BLOTS = 16;

/** The shortest time between two redraws for the promise's breathing. */
const PROMISE_REDRAW_MS = 1000 / PROMISE_REDRAWS_PER_S;

const dryKey = (index: number): string => `map-dry-${index}`;

/** A restored place: its id and the stars it holds. */
export interface RestoredPlace {
  readonly id: string;
  readonly stars: number;
}

export class MapColour {
  private readonly _layers: Phaser.GameObjects.RenderTexture[] = [];
  private readonly _pool: BlotPool;
  private readonly _grow = new Map<string, number>();
  private _restored: readonly RestoredPlace[] = [];
  private _ring: { id: string; progress: number } | null = null;
  private _dirty = true;
  private _promise: string | null = null;
  private _lastBreath = -Infinity;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _parent: Phaser.GameObjects.Container,
    private readonly _model: MapModel,
  ) {
    bakeBlots(_scene);
    this._pool = new BlotPool(_scene, MAX_BLOTS);
  }

  /** Adds the dry layer for a panel whose picture (`key`) has loaded; it is drawn at the next update. */
  addPanel(slice: MapSlice, key: string): void {
    if (this._layers[slice.index]) return;
    const source = this._scene.textures.get(key).getSourceImage();
    const width = Math.max(1, Math.round(slice.width * MAP_DRY_SCALE));
    const height = Math.max(1, Math.round(slice.height * MAP_DRY_SCALE));
    const made = addSketchTexture(
      this._scene,
      dryKey(slice.index),
      source as PictureSource,
      width,
      height,
      'stretch',
      MAP_LOOK,
    );
    if (!made) return;
    const layer = this._scene.add
      .renderTexture(this._sliceX(slice), this._sliceY(slice), width, height)
      .setOrigin(0, 0)
      .setDisplaySize(slice.width, slice.height);
    this._layers[slice.index] = layer;
    this._parent.add(layer);
    this._dirty = true;
  }

  /** Which places are restored, and with how many stars. */
  setRestored(places: readonly RestoredPlace[]): void {
    this._restored = places;
    this._dirty = true;
  }

  /** A place's colour grown to `share` (0 to 1) of what its stars ask for: for the moment it is restored. */
  setGrow(id: string, share: number): void {
    this._grow.set(id, share);
    this._dirty = true;
  }

  /** A ring of colour `progress` (0 to 1) of the way out from a place, or null for none. */
  setRing(id: string | null, progress = 0): void {
    this._ring = id === null ? null : { id, progress };
    this._dirty = true;
  }

  /** The next place to play shows a promise of colour: a small blot that breathes (null for none). */
  setPromise(id: string | null): void {
    this._promise = id;
    this._dirty = true;
  }

  /**
   * Redraws the layers if anything has changed since the last call, or if the promise is on screen
   * (`visible`: the stretch of the scroll axis in view, in map space) and is due its next breath.
   */
  update(time: number, visible?: { from: number; to: number }): void {
    if (!this._dirty && this._promiseDue(time, visible)) this._dirty = true;
    if (!this._dirty) return;
    this._dirty = false;
    this._lastBreath = time;
    const specs = this._specs(time);
    for (const slice of this._model.slices) {
      const layer = this._layers[slice.index];
      if (!layer) continue;
      const used = this._pool.place(
        specs.filter((spec) => this._touches(slice, spec)),
        {
          originX: this._sliceX(slice),
          originY: this._sliceY(slice),
          maskScale: MAP_DRY_SCALE,
          time,
        },
      );
      redrawDryMask(layer, dryKey(slice.index), used);
    }
  }

  /** Whether the promise's blot is in view and is due a redraw. */
  private _promiseDue(time: number, visible?: { from: number; to: number }): boolean {
    const point = this._promisePoint();
    if (!point || time - this._lastBreath < PROMISE_REDRAW_MS) return false;
    if (!visible) return true;
    const at = this._model.wide ? point.x : point.y;
    const reach = promiseRadius(this._model.scale, 0) * 2;
    return at + reach >= visible.from && at - reach <= visible.to;
  }

  /** The promised place's point, unless it is already restored (a bigger blot is there). */
  private _promisePoint(): { x: number; y: number } | null {
    if (!this._promise || this._restored.some((p) => p.id === this._promise)) return null;
    return this._model.places.find((p) => p.id === this._promise) ?? null;
  }

  /** The blots now wanted, in map space. */
  private _specs(time: number): BlotSpec[] {
    const specs: BlotSpec[] = [];
    const promised = this._promisePoint();
    if (promised) {
      specs.push({ x: promised.x, y: promised.y, radius: promiseRadius(this._model.scale, time) });
    }
    for (const place of this._restored) {
      const point = this._model.places.find((p) => p.id === place.id);
      if (!point) continue;
      const radius =
        restoredRadius(place.stars, this._model.scale) * (this._grow.get(place.id) ?? 1);
      if (radius > 1) specs.push({ x: point.x, y: point.y, radius });
      if (this._ring?.id === place.id) {
        const full = restoredRadius(place.stars, this._model.scale);
        specs.push(
          ...waveBlots(this._ring.progress, point.x, point.y, full * RING_REACH, RING_BLOTS),
        );
      }
    }
    return specs;
  }

  /** Whether a blot reaches into a slice (along the scroll axis). */
  private _touches(slice: MapSlice, spec: BlotSpec): boolean {
    const at = this._model.wide ? spec.x : spec.y;
    return at + spec.radius >= slice.offset && at - spec.radius <= slice.offset + slice.length;
  }

  private _sliceX(slice: MapSlice): number {
    return this._model.wide ? slice.offset : 0;
  }

  private _sliceY(slice: MapSlice): number {
    return this._model.wide ? 0 : slice.offset;
  }

  /** Takes the layers, the blots and the baked pictures off the scene (`removeBlots` false leaves the shared blot textures for another scene that is using them). */
  destroy(removeBlots = true): void {
    for (const layer of this._layers) layer?.destroy();
    this._layers.length = 0;
    this._pool.destroy();
    for (const slice of this._model.slices) {
      if (this._scene.textures.exists(dryKey(slice.index))) {
        this._scene.textures.remove(dryKey(slice.index));
      }
    }
    if (removeBlots) removeBlotTextures(this._scene);
  }
}
