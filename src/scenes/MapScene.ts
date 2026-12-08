/**
 * The map (docs/DRY_SPELL_PLAN.md, section 4): the world as one painted picture faded to a pencil
 * sketch, read from Granny's garden to the Space Station. Every restored place colours the land
 * around it. A phone held upright shows the tall map and scrolls it up and down; a screen held
 * sideways shows the wide map and scrolls it left and right. Tapping an open place selects it,
 * tapping it again (or the big play button) starts its show. After a show that restored a place,
 * the colour spreads, the road to the next place lights, the next place opens, Granny hops to it
 * and the next show starts by itself unless the player touches the screen. The pieces are in
 * `map/`; this scene wires them together.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { AD_MUTE_HOOKS } from '../audio/AudioBus';
import { MAP_ART, MAP_ART_WIDE, MAP_PLACES } from '../entities/world/mapPlaces.data';
import { adManager } from '../systems/AdManager';
import { mapOpened, placeRestored } from '../systems/funnel';
import { isPlaceOpen, nextPlace, placeStars, restoredCount } from '../systems/Journey';
import { saveManager } from '../systems/SaveManager';
import { startRoundAfterAdGate } from '../systems/startRound';
import type { MapSceneData, ShowSceneData } from '../types/sceneData';
import { COLOUR } from '../utils/colour';
import { view } from '../utils/view';
import { buildMap, destroyMap, type BuiltMap } from './map/buildMap';
import { playReveal } from './map/MapReveal';
import type { MapDebugState } from './map/mapDebugState';
import { MapHud } from './map/MapHud';
import { mapLayout, type MapLayout } from './map/mapLayout';
import { along, buildMapModel, maxScroll, scrollToPlace, type MapModel } from './map/mapModel';
import { MapRoad } from './map/MapRoad';
import { MapScroll } from './map/MapScroll';
import { showLoadingBar } from './map/mapLoading';
import { ensureMapProps } from './map/placeArt';

/** After the reveal (or on opening from a show with nothing new), the next show follows after this long, ms. */
const AUTO_AFTER_REVEAL_MS = 900;
const AUTO_WITHOUT_REVEAL_MS = 3000;

export class MapScene extends Phaser.Scene {
  private _data: MapSceneData = {};
  private _model!: MapModel;
  private _layout!: MapLayout;
  private _hud!: MapHud;
  private _scroll!: MapScroll;
  private _built!: BuiltMap;
  private _selected: string | null = null;
  private _next: string | null = null;
  private _leaving = false;
  private _touched = false;
  private _busy = false;

  constructor() {
    super('MapScene');
  }

  /** What the show that just ended did, if the player came from one. */
  init(data?: MapSceneData): void {
    this._data = data ?? {};
  }

  /** Loads the slices for the way the screen is held, the first time the map opens. */
  preload(): void {
    const wide = !view.portrait;
    const slices = (wide ? MAP_ART_WIDE : MAP_ART).slices;
    slices.forEach((_, i) => {
      const key = SPRITE_KEYS.mapSlice(wide, i);
      if (!this.textures.exists(key)) this.load.image(key, SPRITE_KEYS.mapSlicePath(wide, i));
    });
    if (this.load.list.size > 0) showLoadingBar(this);
  }

  create(): void {
    this._leaving = false;
    this._touched = false;
    this._busy = false;
    this.cameras.main.setBackgroundColor(COLOUR.cloud);
    const save = saveManager.load();
    const { restoredId, openedId } = this._data;
    const wide = !view.portrait;
    this._model = buildMapModel(wide, { width: view.width, height: view.height });
    this._layout = mapLayout(view);
    ensureMapProps(this);
    mapOpened();

    const built = buildMap(this, this._model, save, this._data);
    this._built = built;

    this._next = restoredId ?? nextPlace(save);
    this._selected = this._next ?? MAP_PLACES[0]?.id ?? null;
    this._hud = new MapHud(this, {
      layout: this._layout,
      save,
      restored: restoredCount(save) - (restoredId ? 1 : 0),
      onGranny: () => this._goTo('GranniesScene'),
      onBlaster: () => this._goTo('ShopScene'),
      onPlay: () => this._selected && this._play(this._selected),
    });
    this._scroll = new MapScroll(this, {
      wide,
      max: () => maxScroll(this._model, this._windowLength(), this._layout.pad),
      lead: this._layout.pad.start,
      onScroll: (offset) => this._place(offset),
      onTap: (x, y) => this._onTap(x, y),
      onDrag: (dragging) => this._hud.setDimmed(dragging),
    });
    const focus = this._model.places.find((p) => p.id === (this._next ?? this._selected));
    this._scroll.scrollTo(
      focus
        ? scrollToPlace(
            this._model,
            along(this._model, focus),
            this._windowLength(),
            this._layout.focus,
            this._layout.pad,
          )
        : 0,
    );
    this._showNext(restoredId !== undefined);
    this.input.once('pointerdown', () => (this._touched = true));
    this.input.once('wheel', () => (this._touched = true));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());

    if (restoredId) this._reveal(restoredId, openedId ?? null);
    else if (this._data.fromShow && this._next) this._autoStart(AUTO_WITHOUT_REVEAL_MS);
  }

  override update(time: number): void {
    this._built.colour?.update(time);
  }

  private _windowLength(): number {
    return this._model.wide ? view.width : view.height;
  }

  /** Puts the map at this scroll: the container moves, the screen's own edge staying where it is. */
  private _place(offset: number): void {
    if (this._model.wide) this._built.container.setPosition(view.left - offset, view.top);
    else this._built.container.setPosition(view.left, view.top - offset);
  }

  /** The pointer, Granny and the selected ring stand at the place to play next; the road leads to it. */
  private _showNext(revealing: boolean): void {
    const save = saveManager.load();
    for (const [id, place] of this._built.places) {
      place.setNext(!revealing && id === this._next);
      place.setSelected(!revealing && id === this._selected);
    }
    const next = this._next ? this._point(this._next) : null;
    if (this._selected) this._hud.showPlace(this._selected, placeStars(save, this._selected));
    if (!next || !this._next) return;
    this._built.road.standBeside(
      next,
      MapRoad.sideFor(this._model.wide, next, this._model.thickness),
    );
    if (revealing) return;
    this._built.road.pointAt(next);
    const before = this._model.places[MAP_PLACES.findIndex((p) => p.id === this._next) - 1];
    if (before) this._built.road.show(before, next, 1);
    else this._built.road.hide();
  }

  private _point(id: string): { x: number; y: number } | null {
    return this._model.places.find((p) => p.id === id) ?? null;
  }

  /** The reveal after a first restoring show (map/MapReveal.ts). */
  private _reveal(restoredId: string, openedId: string | null): void {
    this._busy = true;
    placeRestored(restoredId);
    playReveal({
      scene: this,
      model: this._model,
      save: saveManager.load(),
      colour: this._built.colour,
      road: this._built.road,
      places: this._built.places,
      restoredId,
      openedId,
      onCounted: (count) => this._hud.setRestored(count),
      onOpened: (id) => {
        this._next = id;
        this._selected = id;
      },
      onDone: () => this._finishReveal(),
    });
  }

  private _finishReveal(): void {
    this._busy = false;
    const save = saveManager.load();
    this._next = nextPlace(save) ?? this._next;
    if (this._next) this._selected = this._next;
    this._showNext(false);
    this._autoStart(AUTO_AFTER_REVEAL_MS);
  }

  /** The next show follows by itself after `ms`, unless the player has touched the screen by then. */
  private _autoStart(ms: number): void {
    this.time.delayedCall(ms, () => {
      if (!this._touched && !this._leaving && !this._busy && this._next) {
        this._startShow(this._next);
      }
    });
  }

  private _onTap(worldX: number, worldY: number): void {
    if (this._busy || this._leaving) return;
    const offset = this._scroll.offset;
    const x = worldX - view.left + (this._model.wide ? offset : 0);
    const y = worldY - view.top + (this._model.wide ? 0 : offset);
    for (const place of this._built.places.values()) {
      if (!place.contains(x, y)) continue;
      this.choosePlace(place.id);
      return;
    }
  }

  /** A tap on a place: locked shakes, open selects, the selected one plays. */
  choosePlace(id: string): void {
    const place = this._built.places.get(id);
    if (!place) return;
    if (place.look === 'locked') {
      place.shake();
      return;
    }
    if (id === this._selected) {
      this._play(id);
      return;
    }
    if (this._selected) this._built.places.get(this._selected)?.setSelected(false);
    this._selected = id;
    place.setSelected(true);
    this._hud.showPlace(id, placeStars(saveManager.load(), id));
  }

  /** A play press: through the between-runs break, then the show. */
  private _play(id: string): void {
    if (this._leaving || this._busy || this._built.places.get(id)?.look === 'locked') return;
    this._leaving = true;
    void startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, () => this._startShow(id, true));
  }

  private _startShow(id: string, gated = false): void {
    if (this._leaving && !gated) return;
    this._leaving = true;
    const save = saveManager.load();
    const data: ShowSceneData = {
      worldId: id,
      grannyId: save.selectedGrannyId,
      gunId: save.selectedGunId,
      playerClicked: true,
    };
    this.scene.start('ShowScene', data);
  }

  private _goTo(key: 'GranniesScene' | 'ShopScene'): void {
    if (this._leaving) return;
    this._leaving = true;
    this.scene.start(key);
  }

  private _shutdown(): void {
    this._scroll.destroy();
    this._hud.destroy();
    destroyMap(this, this._model, this._built);
  }

  /** Dev tools (src/dev/mapDebug.ts): where the map is. */
  debugState(): MapDebugState {
    const save = saveManager.load();
    return {
      scroll: this._scroll.offset,
      maxScroll: maxScroll(this._model, this._windowLength(), this._layout.pad),
      wide: this._model.wide,
      selected: this._selected,
      next: this._next,
      open: MAP_PLACES.filter((p) => isPlaceOpen(save, p.id)).map((p) => p.id),
      restored: MAP_PLACES.filter((p) => placeStars(save, p.id) > 0).map((p) => p.id),
      busy: this._busy,
    };
  }

  /** Dev tools: scrolls so a place sits in the middle of the window. */
  debugScrollTo(id: string): void {
    const point = this._point(id);
    if (point) {
      this._scroll.scrollTo(
        scrollToPlace(
          this._model,
          along(this._model, point),
          this._windowLength(),
          0.5,
          this._layout.pad,
        ),
      );
    }
  }
}
