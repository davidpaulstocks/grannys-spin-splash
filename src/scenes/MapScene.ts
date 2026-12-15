/**
 * The map (docs/DRY_SPELL_PLAN.md, section 4), the way through the game: the world as one painted
 * picture faded to a pencil sketch, read from Granny's garden to the Space Station, with Granny on
 * it. The player walks her (tap, hold, drag or arrow keys) anywhere on the whole map; the camera
 * follows her; coins lie about to find; each place's band is heard as she nears it. Every place is
 * done (colour, a tick, its stars), next (the one gold ring, the big arrow and a dotted trail; the
 * play button starts it wherever she stands) or later (a pencil sketch with a padlock; its caged
 * bandleader fades in as she passes). After a show she is seen to advance and then the map waits
 * for the player: play (which pulses) or a tap on the place starts the next show, and a BUY offer
 * rises over the BLASTER card when the next blaster can be afforded. The painted panels load as she nears them. The pieces are in `map/` and the
 * decisions in `MapController`; this builds them and runs the frame.
 */

import Phaser from 'phaser';
import { queueGrannyPoses } from '../entities/granny/grannyArtLoader';

import { SPRITE_KEYS } from '../assets/keys';
import { MAP_PLACES } from '../entities/world/mapPlaces.data';
import { mapOpened } from '../systems/funnel';
import { MAX_SHOW_STARS, nextPlace, passedCount, placeStars } from '../systems/Journey';
import { saveManager } from '../systems/SaveManager';
import type { MapSceneData, ShowSceneData } from '../types/sceneData';
import { holdForPictures } from '../utils/artGate';
import { showArtFor } from './show/placeArtFor';
import { COLOUR } from '../utils/colour';
import { view } from '../utils/view';
import { buildMap, destroyMap, type BuiltMap } from './map/buildMap';
import { buildWalk } from './map/buildWalk';
import { MapBand } from './map/MapBand';
import { bandleaderFor, leaderPictures } from '../entities/bandleader/bandleader.data';
import { queueCagePictures } from './show/cageArt';
import { queuePicture } from '../utils/onDemandArt';
import { MapController } from './map/MapController';
import { OfferHost } from './map/OfferHost';
import { offerLayout } from './map/offerLayout';
import { placeMarkFor } from './map/placeStates';
import { PARADE_MAX, paradeOrder, rescuedIds } from './map/paradeRules';
import { fromShares, type MapDebugParts } from './map/mapDebugState';
import { MapHud } from './map/MapHud';
import { mapLayout } from './map/mapLayout';
import { initialPanels, showLoadingBar } from './map/mapLoading';
import { addMapStick } from './map/MapStick';
import { startPlaceId } from './map/mapStart';
import { recallWalk, rememberWalk } from './map/mapMemory';
import { along, buildMapModel, type MapModel } from './map/mapModel';
import { MapPanels } from './map/MapPanels';
import { MapSpace } from './map/MapSpace';
import { ensureMapProps } from './map/placeArt';
import { arrivedAt, standSpot, walkBounds } from './map/walkRules';

export class MapScene extends Phaser.Scene {
  private _data: MapSceneData = {};
  private _model!: MapModel;
  private _built!: BuiltMap;
  private _hud!: MapHud;
  private _panels!: MapPanels;
  private _band!: MapBand;
  private _ctl!: MapController;
  private _offers!: OfferHost;
  private _bounds: { left: number; right: number; top: number; bottom: number } | null = null;

  constructor() {
    super('MapScene');
  }

  /** What the show that just ended did, if the player came from one. */
  init(data?: MapSceneData): void {
    this._data = data ?? {};
  }

  /** Loads the panels around where Granny starts, the first time the map opens (the rest are fetched as she walks). */
  preload(): void {
    queueGrannyPoses(this, saveManager.load().selectedGrannyId);
    const wide = !view.portrait;
    const save0 = saveManager.load();
    const m0 = buildMapModel(wide, { width: view.width, height: view.height });
    const startPoint = m0.places.find((p) => p.id === startPlaceId(save0, this._data));
    const arrivedFromShow =
      this._data.restoredId !== undefined || this._data.playedId !== undefined;
    const recalled = arrivedFromShow ? null : recallWalk();
    const shares = recalled ? (wide ? recalled.x : recalled.y) : null;
    const startAlong =
      shares !== null ? shares * m0.length : startPoint ? along(m0, startPoint) : 0;
    const windowLength = wide ? view.width : view.height;
    // After a show Granny walks on to the next place: the panels there are in before the reveal begins, so no bare paper shows under the camera.
    const goal = arrivedFromShow ? m0.places.find((p) => p.id === nextPlace(save0)) : undefined;
    const wantedPanels = new Set([
      ...initialPanels(m0, startAlong, windowLength),
      ...(goal ? initialPanels(m0, along(m0, goal), windowLength) : []),
    ]);
    for (const index of wantedPanels) {
      const key = SPRITE_KEYS.mapSlice(wide, index);
      if (!this.textures.exists(key)) this.load.image(key, SPRITE_KEYS.mapSlicePath(wide, index));
    }
    const save = saveManager.load();
    const rescued = rescuedIds((id) => placeStars(save, id));
    const wanted = paradeOrder(rescued, PARADE_MAX);
    if (wanted.length === 0) wanted.push(MAP_PLACES[0]?.id ?? '');
    for (const id of wanted) {
      const leader = bandleaderFor(id);
      if (leader) queuePicture(this, leader.spriteKey, leader.path);
    }
    const nextId = nextPlace(save);
    const caged = MAP_PLACES.map((p) => p.id).filter(
      (id) =>
        (id === nextId && placeStars(save, id) < MAX_SHOW_STARS) ||
        placeMarkFor(save, id) === 'caged-open',
    );
    for (const def of caged.map((id) => bandleaderFor(id))) {
      for (const pic of def ? leaderPictures(def, true) : []) queuePicture(this, pic.key, pic.path);
    }
    if (caged.length > 0) queueCagePictures(this);
    queuePicture(this, SPRITE_KEYS.mapObject('map_coin'), SPRITE_KEYS.mapObjectPath('map_coin'));
    if (this.load.list.size > 0) showLoadingBar(this);
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLOUR.cloud);
    const save = saveManager.load();
    const { restoredId, playedId } = this._data;
    const advancing = restoredId !== undefined || playedId !== undefined;
    const m = buildMapModel(!view.portrait, { width: view.width, height: view.height });
    const base = mapLayout(view);
    // Upright, a BUY offer stands above the plate: the next place opens above it.
    const offerFocus = OfferHost.affordable() ? offerLayout(view, base).focus : null;
    const layout =
      offerFocus === null ? base : { ...base, focus: Math.min(base.focus, offerFocus) };
    this._model = m;
    ensureMapProps(this);
    mapOpened();
    this._built = buildMap(this, m, save, this._data);
    const space = new MapSpace(m, this._built.container);
    this._band = new MapBand();
    const rescued = rescuedIds((id) => placeStars(save, id)).filter((id) => id !== restoredId);
    this._hud = new MapHud(this, {
      layout,
      save,
      restored: passedCount(save) - (restoredId ? 1 : 0),
      freed: rescued.length,
      newestLeader: rescued[rescued.length - 1] ?? null,
      onGranny: () => this._goTo('GranniesScene'),
      onBlaster: () => this._goTo('ShopScene'),
      onPlay: () => this._ctl.selected && this._ctl.play(this._ctl.selected),
      onFinale: () => this._ctl.playFinale(),
      onBack: () => this._ctl.goBack(),
    });
    this._ctl = new MapController({
      scene: this,
      model: m,
      space,
      built: this._built,
      hud: this._hud,
      band: this._band,
      data: this._data,
      onSettled: () => this._offers.refresh(),
      leaveTo: (key, data) => {
        // Hold on the map until the show's pictures are in (or 8 s have passed): see utils/artGate.ts.
        const worldId = (data as Partial<ShowSceneData> | undefined)?.worldId;
        const pictures = key === 'ShowScene' && worldId ? showArtFor(worldId) : [];
        holdForPictures(this, pictures, () => this.scene.start(key, data));
      },
    });
    this._offers = new OfferHost({
      scene: this,
      selected: () => this._ctl.selected,
      calm: () => !this._ctl.busy && !this._ctl.leaving,
      bank: { at: layout.coins, set: (v) => this._hud.setCoins(v) },
      hold: () => {
        this._ctl.busy = true;
      },
      release: () => {
        this._ctl.busy = false;
      },
    });
    const ctl = this._ctl;
    const startId = startPlaceId(save, this._data);
    ctl.next = restoredId ?? nextPlace(save);
    ctl.selected = restoredId ?? playedId ?? ctl.next ?? startId;
    const recalled = advancing ? null : recallWalk();
    ctl.rig = buildWalk(this, {
      model: m,
      layout,
      built: this._built,
      save,
      start: recalled
        ? fromShares(m, recalled.x, recalled.y)
        : standSpot(m, space.point(startId) ?? { x: 0, y: 0 }),
      bounds: walkBounds(m),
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
      onCollect: (spot) => ctl.collectCoin(spot),
      onArrive: () => {
        this._hud.setCoins(saveManager.load().vault);
        // The coins just gathered may have made the next blaster affordable: its offer rises at once.
        this._offers.ensure();
      },
      rescued,
    });
    addMapStick(this, ctl.rig.input, (dir) => {
      ctl.rig.input.stick = dir;
      if (dir) ctl.touch();
    });
    this._bounds = { left: view.left, right: view.right, top: view.top, bottom: layout.fade.y };
    this._panels = new MapPanels(this, m, this._built, m.wide ? view.width : view.height);
    ctl.showNext(advancing);
    // Every place restored: the Grand Finale's button (with its fanfare the first time).
    if (!advancing) ctl.showFinaleButton();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());
    if (advancing) ctl.advance();
    else this._offers.refresh(this._data.afterPurchase ? OfferHost.BEAT_MS : 0);
  }

  override update(time: number, delta: number): void {
    const ctl = this._ctl;
    const { walker, camera, input, coins, arrow, parade } = ctl.rig;
    this._built.colour?.update(time, this._inView());
    input.update(time);
    walker.update(delta, time);
    camera.follow(delta, walker.walk);
    this._panels.update(time, camera.offset);
    coins.update(walker.position);
    parade.update(walker.position, delta, time, walker.moving);
    ctl.arrive();
    ctl.tease(time);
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
    const calm = !ctl.busy && !ctl.leaving;
    const atNext = point !== undefined && arrivedAt(walker.position, point);
    this._built.trail.update(time, walker.position, ctl.nextIndex, this._inView(), !calm || atNext);
    this._hud.setBack(calm && arrow.visible, this._backAngle(screen));
    this._band.update(delta, walker.position, ctl.musicPlaces(), calm);
  }

  /** The direction from the middle of the screen to the next place, for the back button's needle. */
  private _backAngle(screen: { x: number; y: number } | null): number {
    if (!screen) return 0;
    return Math.atan2(screen.y - view.centreY, screen.x - view.centreX);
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
    this._panels.destroy();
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
    };
  }

  /** Dev tools: asks Granny to walk to a point given as shares of the map's size. */
  debugWalkTo(sx: number, sy: number): void {
    this._ctl.rig.walker.walkTo(fromShares(this._model, sx, sy));
  }
}
