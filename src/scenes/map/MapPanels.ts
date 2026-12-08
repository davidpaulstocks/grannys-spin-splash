/**
 * Fetches the map's painted panels as Granny nears them (rules in `panelRules.ts`). Only the panels
 * around the opening view are loaded with the scene; as she walks, the panels one window ahead of
 * the view (and behind it) are fetched, each once, and joined to the map the moment they arrive.
 * Until then the page's own colour shows there, so walking far ahead never waits and never loads
 * the whole painting at once.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import type { BuiltMap } from './buildMap';
import type { MapModel } from './mapModel';
import { panelsToFetch, panelsWanted } from './panelRules';

/** The panels wanted are worked out this often, ms. */
const CHECK_EVERY_MS = 200;

export class MapPanels {
  private readonly _loaded = new Set<number>();
  private readonly _pending = new Set<number>();
  private _last = -CHECK_EVERY_MS;
  private _dead = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _model: MapModel,
    private readonly _built: BuiltMap,
    private readonly _windowLength: number,
  ) {
    for (const slice of _model.slices)
      if (this._built.addPanel(slice.index)) this._loaded.add(slice.index);
  }

  /** Panels now on the map. */
  get count(): number {
    return this._loaded.size;
  }

  /** Each frame: fetches any panel newly wanted for a view that starts at `scroll`. */
  update(timeMs: number, scroll: number): void {
    if (timeMs - this._last < CHECK_EVERY_MS) return;
    this._last = timeMs;
    const wanted = panelsWanted(this._model.slices, scroll, this._windowLength);
    for (const index of panelsToFetch(wanted, this._loaded, this._pending)) this._fetch(index);
  }

  /** Nothing more is added once the scene is going. */
  destroy(): void {
    this._dead = true;
  }

  private _fetch(index: number): void {
    const wide = this._model.wide;
    const key = SPRITE_KEYS.mapSlice(wide, index);
    if (this._scene.textures.exists(key)) {
      if (this._built.addPanel(index)) this._loaded.add(index);
      return;
    }
    this._pending.add(index);
    this._scene.load.once(`filecomplete-image-${key}`, () => {
      if (this._dead) return;
      if (this._built.addPanel(index)) this._loaded.add(index);
    });
    this._scene.load.image(key, SPRITE_KEYS.mapSlicePath(wide, index));
    if (!this._scene.load.isLoading()) this._scene.load.start();
  }
}
