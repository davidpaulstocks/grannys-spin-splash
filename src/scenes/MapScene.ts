/**
 * The map (docs/DRY_SPELL_PLAN.md, section 4), the way through the game: the world as one painted
 * picture faded to a pencil sketch, read from Granny's garden to the Space Station, with Granny on
 * it. The player walks her (tap, hold, drag or arrow keys) anywhere up to the mist line just past
 * the next place not yet restored; the camera follows her; coins lie about to find; each place's
 * band is heard as she nears it. Walking up to an open place selects it and the play button starts
 * its show; a locked one opens a peek at its world. After a show she is seen to advance and the
 * next show starts by itself unless the player takes control. The pieces are in `map/` and the
 * decisions in `MapController`; this builds them and runs the frame.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { MAP_ART, MAP_ART_WIDE, MAP_PLACES } from '../entities/world/mapPlaces.data';
import { mapOpened } from '../systems/funnel';
import {
  firstUnrestored,
  isPlaceOpen,
  MAX_SHOW_STARS,
  nextPlace,
  placeStars,
  restoredCount,
} from '../systems/Journey';
import { saveManager } from '../systems/SaveManager';
import type { MapSceneData } from '../types/sceneData';
import { COLOUR } from '../utils/colour';
import { view } from '../utils/view';
import { buildMap, destroyMap, type BuiltMap } from './map/buildMap';
import { buildWalk } from './map/buildWalk';
import { MapBand } from './map/MapBand';
import { bandleaderFor } from '../entities/bandleader/bandleader.data';
import { queueCagePictures } from './show/cageArt';
import { queuePicture } from '../utils/onDemandArt';
import { MapController } from './map/MapController';
import { PARADE_MAX, paradeOrder, rescuedIds } from './map/paradeRules';
import { fromShares, type MapDebugParts } from './map/mapDebugState';
import { MapHud } from './map/MapHud';
import { mapLayout } from './map/mapLayout';
import { showLoadingBar } from './map/mapLoading';
import { recallWalk, rememberWalk } from './map/mapMemory';
import { buildMapModel, type MapModel } from './map/mapModel';
import { MapPeek } from './map/MapPeek';
import { MapSpace } from './map/MapSpace';
import { ensureMapProps } from './map/placeArt';
import { standSpot, walkBounds } from './map/walkRules';

export class MapScene extends Phaser.Scene {
  private _data: MapSceneData = {};
  private _model!: MapModel;
  private _built!: BuiltMap;
  private _hud!: MapHud;
  private _peek!: MapPeek;
  private _band!: MapBand;
  private _ctl!: MapController;
  private _bounds: { left: number; right: number; top: number; bottom: number } | null = null;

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
    // The rescued bandleaders who walk behind her (and the one that hops out of a place just restored).
    const save = saveManager.load();
    const rescued = rescuedIds((id) => placeStars(save, id));
    const wanted = paradeOrder(rescued, PARADE_MAX);
    if (wanted.length === 0) wanted.push(MAP_PLACES[0]?.id ?? '');
    for (const id of wanted) {
      const leader = bandleaderFor(id);
      if (leader) queuePicture(this, leader.spriteKey, leader.path);
    }
    // The next place's bandleader, still in its cage until the place has three stars.
    const nextId = nextPlace(save);
    if (nextId && placeStars(save, nextId) < MAX_SHOW_STARS) {
      const captive = bandleaderFor(nextId);
      if (captive) queuePicture(this, captive.spriteKey, captive.path);
      queueCagePictures(this);
    }
    queuePicture(this, SPRITE_KEYS.mapObject('map_coin'), SPRITE_KEYS.mapObjectPath('map_coin'));
    if (this.load.list.size > 0) showLoadingBar(this);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLOUR.cloud);
    const save = saveManager.load();
    const { restoredId, playedId } = this._data;
    const advancing = restoredId !== undefined || playedId !== undefined;
    const m = buildMapModel(!view.portrait, { width: view.width, height: view.height });
    const layout = mapLayout(view);
    this._model = m;
    ensureMapProps(this);
    mapOpened();
    this._built = buildMap(this, m, save, this._data);
    const space = new MapSpace(m, this._built.container);
    this._peek = new MapPeek(this, this._built.container, m);
    this._band = new MapBand();
    const rescued = rescuedIds((id) => placeStars(save, id)).filter((id) => id !== restoredId);
    this._hud = new MapHud(this, {
      layout,
      save,
      restored: restoredCount(save) - (restoredId ? 1 : 0),
      newestLeader: rescued[rescued.length - 1] ?? null,
      onGranny: () => this._goTo('GranniesScene'),
      onBlaster: () => this._goTo('ShopScene'),
      onPlay: () => this._ctl.selected && this._ctl.play(this._ctl.selected),
      onFinale: () => this._ctl.playFinale(),
    });
    this._ctl = new MapController({
      scene: this,
      model: m,
      space,
      built: this._built,
      hud: this._hud,
      peek: this._peek,
      band: this._band,
      data: this._data,
      leaveTo: (key, data) => this.scene.start(key, data),
    });
    const ctl = this._ctl;
    ctl.applyFog();

    // The mist lies past the first place not restored; while an advance is to play, that is the one just restored.
    const mistPlace = restoredId ?? firstUnrestored(save);
    this._built.mist.setLine(space.mistAlong(mistPlace));
    const lastPlayed = MAP_PLACES.some(
      (p) => p.id === save.selectedWorldId && isPlaceOpen(save, p.id),
    )
      ? save.selectedWorldId
      : (MAP_PLACES[0]?.id ?? '');
    const startId = restoredId ?? playedId ?? lastPlayed;
    ctl.next = restoredId ?? nextPlace(save);
    ctl.selected = startId;
    const recalled = advancing ? null : recallWalk();
    const mistIndex = MAP_PLACES.findIndex((p) => p.id === mistPlace);
    ctl.rig = buildWalk(this, {
      model: m,
      layout,
      built: this._built,
      save,
      start: recalled
        ? fromShares(m, recalled.x, recalled.y)
        : standSpot(m, space.point(startId) ?? { x: 0, y: 0 }),
      bounds: walkBounds(m, this._built.mist.line),
      placesReached: mistIndex < 0 ? MAP_PLACES.length : mistIndex + 1,
      windowLength: m.wide ? view.width : view.height,
      onScroll: (offset) => space.place(offset),
      toMap: (x, y) => space.toMap(x, y),
      toScreen: (p) => space.toScreen(p),
      enabled: () => !ctl.busy && !ctl.leaving,
      onTap: (map) => ctl.tap(map),
      onHold: (map) => {
        ctl.rig.walker.hold(map);
        this._hud.setDimmed(map !== null);
      },
      onTouch: () => ctl.touch(),
      onCollect: () => ctl.collectCoin(),
      onArrive: () => this._hud.setCoins(saveManager.load().vault),
      rescued,
    });
    this._bounds = { left: view.left, right: view.right, top: view.top, bottom: layout.fade.y };
    ctl.showNext(advancing);
    // Every place restored: the Grand Finale's button (with its fanfare the first time).
    if (!advancing) ctl.showFinaleButton();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());
    if (advancing) ctl.advance();
  }

  override update(time: number, delta: number): void {
    const ctl = this._ctl;
    const { walker, camera, input, coins, arrow, parade } = ctl.rig;
    this._built.colour?.update(time, this._inView());
    input.update(time);
    if (walker.update(delta, time)) ctl.nudgeLocked(time);
    camera.follow(delta, walker.walk);
    coins.update(walker.position);
    parade.update(walker.position, delta, time, walker.moving);
    ctl.arrive();
    const next = this._built.places.get(ctl.next ?? '');
    const point = this._model.places.find((p) => p.id === ctl.next);
    const screen = next && point && !ctl.busy ? this._ctlScreen(point) : null;
    if (this._bounds) {
      arrow.update(time, screen, this._bounds, {
        left: view.left,
        right: view.right,
        top: view.top,
        bottom: view.bottom,
      });
    }
    this._band.update(delta, walker.position, ctl.musicPlaces(), !ctl.busy && !ctl.leaving);
  }

  /** The stretch of the scroll axis on screen now, in map space. */
  private _inView(): { from: number; to: number } {
    const c = this._built.container;
    return this._model.wide
      ? { from: view.left - c.x, to: view.right - c.x }
      : { from: view.top - c.y, to: view.bottom - c.y };
  }

  /** A point on the map as a point on the screen. */
  private _ctlScreen(map: { x: number; y: number }): { x: number; y: number } {
    const c = this._built.container;
    return { x: map.x + c.x, y: map.y + c.y };
  }

  private _goTo(key: 'GranniesScene' | 'ShopScene'): void {
    if (this._ctl.leaving) return;
    this._ctl.leaving = true;
    this.scene.start(key);
  }

  private _shutdown(): void {
    const at = this._ctl.rig.walker.position;
    const m = this._model;
    rememberWalk({
      x: at.x / (m.wide ? m.length : m.thickness),
      y: at.y / (m.wide ? m.thickness : m.length),
    });
    this._band.stop();
    this._peek.destroy();
    this._ctl.rig.destroy();
    this._hud.destroy();
    destroyMap(this, m, this._built);
  }

  /** Dev tools (src/dev/mapDebug.ts): the scene's parts, for the report. */
  debugParts(): MapDebugParts {
    return {
      model: this._model,
      built: this._built,
      rig: this._ctl.rig,
      save: saveManager.load(),
      selected: this._ctl.selected,
      next: this._ctl.next,
      busy: this._ctl.busy,
      singing: this._band.playing,
      peeking: this._peek.isOpen,
    };
  }

  /** Dev tools: asks Granny to walk to a point given as shares of the map's size. */
  debugWalkTo(sx: number, sy: number): void {
    this._ctl.rig.walker.walkTo(fromShares(this._model, sx, sy));
  }
}
