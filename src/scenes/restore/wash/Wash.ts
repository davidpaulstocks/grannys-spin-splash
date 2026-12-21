/**
 * wash/: the colour that stays (docs/FINAL_STRATEGY.md, lane 1). Every landing is stamped here
 * first; the stamp erases the pencil over the picture for good and marks the memory grid. A jet
 * held within a few px bleeds wider, a press is a bigger blot (the caller sizes it), a musician
 * who is back blooms, and a padlock floods a band of the picture. Rebuilt from its grid after a
 * scene restart. No clock: growth is driven by the frame's own delta.
 */

import { WASH_CELL_PX } from '../restore.data';
import type { RestoreContext, WashPort } from '../restore.types';
import { WASH_REBUILD_RADIUS_CELLS, WASH_FLOOD_RADIUS_CELLS, WASH_WHOLE_SHARE } from './wash.data';
import { WashGrid } from './washGrid';
import { WashLayer } from './WashLayer';
import {
  bledRadius,
  easeOut,
  floodBand,
  growerRadius,
  sweepCentres,
  trackHold,
  type FloodBand,
  type HoldState,
} from './washRules';
import { onViewChange, view } from '../../../utils/view';

interface Bloom {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly ms: number;
  elapsed: number;
  drawn: number;
}

interface Flood {
  readonly band: FloodBand;
  readonly ms: number;
  elapsed: number;
  progress: number;
}

/** A bloom is redrawn only once it has grown this many px past its last stamp. */
const BLOOM_STEP_PX = 3;

export class Wash implements WashPort {
  private _grid: WashGrid;
  private _stopWatching: (() => void) | null = null;
  private _layer: WashLayer | null = null;
  private _hold: HoldState | null = null;
  private _now = 0;
  private readonly _blooms: Bloom[] = [];
  private readonly _floods: Flood[] = [];

  constructor(private readonly _ctx: RestoreContext) {
    this._grid = new WashGrid(view.left, view.top, view.width, view.height, WASH_CELL_PX);
  }

  start(): void {
    this._layer = WashLayer.create(this._ctx.scene, this._ctx.world.id);
    this._stopWatching = onViewChange(() => this._relayout());
  }

  update(_time: number, delta: number): void {
    this._now += delta;
    for (let i = this._blooms.length - 1; i >= 0; i--) {
      const bloom = this._blooms[i] as Bloom;
      bloom.elapsed += delta;
      const radius = growerRadius(bloom.radius, bloom.elapsed, bloom.ms);
      const done = bloom.elapsed >= bloom.ms;
      if (done || radius - bloom.drawn >= BLOOM_STEP_PX) {
        this._paint(bloom.x, bloom.y, radius);
        bloom.drawn = radius;
      }
      if (done) this._blooms.splice(i, 1);
    }
    for (let i = this._floods.length - 1; i >= 0; i--) {
      const flood = this._floods[i] as Flood;
      flood.elapsed += delta;
      const to = flood.ms <= 0 ? 1 : easeOut(flood.elapsed / flood.ms);
      this._sweep(flood, to);
      if (flood.elapsed >= flood.ms) this._floods.splice(i, 1);
    }
    this._layer?.update();
  }

  destroy(): void {
    this._stopWatching?.();
    this._stopWatching = null;
    this._layer?.destroy();
    this._layer = null;
    this._blooms.length = 0;
    this._floods.length = 0;
  }

  /** A landing: colour of `radius` px (wider if the jet has been held still) is left at (x, y); returns the cells newly coloured. */
  stamp(x: number, y: number, radius: number): number {
    this._hold = trackHold(this._hold, x, y, this._now);
    return this._paint(x, y, bledRadius(radius, this._hold));
  }

  /** Colour spreads from (x, y) out to `radius` over `ms`. */
  bloom(x: number, y: number, radius: number, ms: number): void {
    if (ms <= 0) {
      this._paint(x, y, radius);
      return;
    }
    this._blooms.push({ x, y, radius, ms, elapsed: 0, drawn: 0 });
  }

  /** Clears the band of the picture from `topShare` to `bottomShare` of its height, sweeping across over `ms`. */
  floodBand(topShare: number, bottomShare: number, ms: number): void {
    const band = floodBand(view.left, view.top, view.width, view.height, topShare, bottomShare);
    if (band.y1 <= band.y0) return;
    const flood: Flood = { band, ms, elapsed: 0, progress: 0 };
    if (ms <= 0) {
      this._sweep(flood, 1);
      return;
    }
    this._floods.push(flood);
  }

  /** Clears the whole picture over `ms`. */
  floodAll(ms: number): void {
    this.floodBand(0, 1, ms);
  }

  coverage(): number {
    return this._grid.coverage();
  }

  serialise(): string {
    return this._grid.serialise();
  }

  /** Rebuilds the layer from saved grid text; text it cannot read leaves the picture as it is. */
  restore(data: string): void {
    if (!data || !this._grid.load(data)) return;
    const layer = this._layer;
    if (!layer) return;
    layer.reset();
    const radius = WASH_CELL_PX * WASH_REBUILD_RADIUS_CELLS;
    for (const c of this._grid.coveredCentres()) layer.queue(c.x, c.y, radius);
    layer.flushAll();
  }

  /**
   * The screen was resized without being turned (a window or Poki's frame changing width): the
   * pencil is redrawn to cover the new view, so the strips a wider screen adds are pencil too, and
   * what was already in colour is laid back over it. A place that was fully in colour stays so.
   */
  private _relayout(): void {
    const layer = this._layer;
    if (!layer) return;
    const old = this._grid;
    const centres = old.coveredCentres();
    const whole = old.coverage() >= WASH_WHOLE_SHARE;
    for (const flood of this._floods) this._sweep(flood, 1);
    this._floods.length = 0;
    this._blooms.length = 0;
    layer.destroy();
    this._grid = new WashGrid(view.left, view.top, view.width, view.height, WASH_CELL_PX);
    this._layer = WashLayer.create(this._ctx.scene, this._ctx.world.id);
    if (!this._layer) return;
    const radius = WASH_CELL_PX * WASH_REBUILD_RADIUS_CELLS;
    for (const c of centres) this._paint(c.x, c.y, radius);
    if (whole) this.floodAll(0);
    this._layer.flushAll();
  }

  private _paint(x: number, y: number, radius: number): number {
    const fresh = this._grid.markCircle(x, y, radius);
    this._layer?.queue(x, y, radius);
    return fresh;
  }

  private _sweep(flood: Flood, to: number): void {
    const radius = WASH_CELL_PX * WASH_FLOOD_RADIUS_CELLS;
    const centres = sweepCentres(flood.band, radius, flood.progress, to);
    for (const c of centres) this._layer?.queue(c.x, c.y, radius);
    this._grid.markRect(
      flood.band.left,
      flood.band.y0,
      flood.band.left + to * flood.band.width,
      flood.band.y1,
    );
    flood.progress = to;
  }
}
