/**
 * The painted adventure map under the tour bus: the same pictures the map screen is made of
 * (`buildMap`: the painting, its pencil-sketch layer with colour round every restored place, the
 * road, a picture for every place), scrolled by the ride's camera, with the bus on it, the freed
 * bandleader waving at the place just left, a chest on the road when a prize waits and, on
 * arrival, colour spreading over the next place under its name. Only the panels near the road are
 * loaded (`routePanels`).
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { WORLD_DEFS } from '../../../entities/world/world.data';
import { playUpgrade } from '../../../audio/SFX';
import { placeStars } from '../../../systems/Journey';
import type { SaveData } from '../../../types/save';
import { COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { buildMap, type BuiltMap } from '../../map/buildMap';
import { MapSpace } from '../../map/MapSpace';
import type { Point } from '../../map/mapRules';
import { removePlaceArt } from '../../map/placeArt';
import { ClimaxFx } from '../../show/climax/ClimaxFx';
import { buildTopBus } from './topBus';
import { chestKey } from '../busArt';
import { BUS_MAP, FLAG, FROM_GROW_MS } from './busMap.data';
import { routeScroll, type BusRoute } from './busMapRoute';
import { mapSaveFor } from './busMapSave';
import { MapBus } from './MapBus';
import { hopLeaderAboard, popLeader } from './busLeader';
import { BusAhead } from './BusAhead';
import { captiveOffset } from '../../map/captiveRules';

/** The pieces of a map a ride needs, and the effects drawn over it. */
export class BusMapStage {
  readonly bus: MapBus;
  readonly fx: ClimaxFx;
  private readonly _built: BuiltMap;
  private readonly _space: MapSpace;
  private readonly _mapSave: SaveData;
  private _leader: Phaser.GameObjects.Image | null = null;
  private _chest: Phaser.GameObjects.Image | null = null;
  private _ahead: BusAhead | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    save: SaveData,
    private readonly _route: BusRoute,
    private readonly _fromId: string,
    private readonly _toId: string | null,
  ) {
    this._mapSave = mapSaveFor(save);
    this._built = buildMap(_scene, _route.model, this._mapSave, {});
    this._space = new MapSpace(_route.model, this._built.container);
    this._built.container.setDepth(0);
    this._space.place(routeScroll(_route, 0));
    // The place just left is still waiting to be coloured in: it grows as the ride begins.
    this._built.colour?.setGrow(_fromId, 0);
    this._built.road.show(_route.start, _route.end, 0);
    const width = _route.model.wide ? BUS_MAP.widthSideways : BUS_MAP.widthUpright;
    this.bus = new MapBus(_scene, this._built.container, buildTopBus(_scene, save, width), _route);
    this.fx = new ClimaxFx(_scene);
  }

  /** The camera: scrolls the map to the ride's progress `p`. */
  follow(p: number): void {
    this._space.place(routeScroll(this._route, p));
    this._built.road.light(p);
  }

  /** A map point as a point on the screen. */
  toScreen(point: Point): Point {
    return this._space.toScreen(point);
  }

  /** Every frame: the colour layer redraws if anything changed, the exhaust ages, the effects play. */
  update(time: number, dtMs: number): void {
    const c = this._built.container;
    const model = this._route.model;
    this._built.colour?.update(
      time,
      model.wide
        ? { from: -c.x, to: -c.x + this._route.windowLength }
        : { from: -c.y, to: -c.y + this._route.windowLength },
    );
    this.bus.update(dtMs);
    this.fx.update(dtMs);
  }

  /** The colour spreads round the place just left, and its freed bandleader pops up beside it and waves. */
  begin(): void {
    this._grow(this._fromId, FROM_GROW_MS);
    this._leader = popLeader(this._scene, this._built.container, this._route, this._fromId);
    const at = this.toScreen(this._route.fromLandmark);
    this.fx.ringAt(at.x, at.y, FLAG.ringReach);
  }

  /** The bandleader hops from beside the place on to the bus, which then shows it among its riders. */
  hopAboard(): void {
    hopLeaderAboard(this._scene, this._leader, this.bus);
    this._leader = null;
  }

  /** The prize chest stands on the road; returns it. */
  addChest(): Phaser.GameObjects.Image | null {
    const at = this._route.chest;
    if (!at) return null;
    const chest = this._scene.add.image(at.x, at.y, chestKey(this._scene, false)).setOrigin(0.5, 1);
    chest.setScale(BUS_MAP.chestHeight / chest.height);
    this._built.container.add(chest);
    this._chest = chest;
    this._scene.tweens.add({
      targets: chest,
      y: at.y - 6,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    return chest;
  }

  /** A "?" chest with sparkles stands on the road ahead (the next prize is near but not yet earned). */
  addMystery(oneMore: boolean): void {
    this._ahead ??= new BusAhead(this._scene, this._built.container, this._route, oneMore);
  }

  /** The next place's bandleader stands caged beside its landmark, rattling, so the ride ends on a cliffhanger. */
  teaseNext(): void {
    const id = this._toId;
    const place = id === null ? undefined : this._route.model.places.find((p) => p.id === id);
    if (id === null || !place) return;
    this._built.places.get(id)?.setCaptive(true, captiveOffset(this._route.model, place), 'cage');
  }

  /** The chest image on the road, if one is still there. */
  chestImage(): Phaser.GameObjects.Image | null {
    return this._chest;
  }

  /** Where the chest's feet are on the screen now. */
  chestFeet(): Point {
    const chest = this._chest;
    return this.toScreen(chest ? { x: chest.x, y: chest.y } : this._route.start);
  }

  /** The chest is spent: it shrinks away so the bus can drive over where it stood. */
  clearChest(): Promise<void> {
    const chest = this._chest;
    this._chest = null;
    if (!chest) return Promise.resolve();
    this._scene.tweens.killTweensOf(chest);
    return new Promise((resolve) =>
      this._scene.tweens.add({
        targets: chest,
        scale: 0,
        alpha: 0,
        duration: 160,
        onComplete: () => {
          chest.destroy();
          resolve();
        },
      }),
    );
  }

  /** The bus has arrived: the colour spreads over the next place with a burst, a ding and its name. */
  arrive(): Promise<void> {
    const id = this._toId;
    const to = this._route.toLandmark;
    if (id === null || !this._route.toIsPlace) return Promise.resolve();
    const restored = MAP_PLACES.filter((p) => placeStars(this._mapSave, p.id) > 0).map((p) => ({
      id: p.id,
      stars: placeStars(this._mapSave, p.id),
    }));
    this._built.colour?.setRestored([...restored, { id, stars: 1 }]);
    this._built.places.get(id)?.pop();
    const at = this.toScreen(to);
    this.fx.ringAt(at.x, at.y, FLAG.ringReach);
    this.fx.glowAt(at.x, at.y, FLAG.ringReach);
    const coins = this.fx.lowPower ? Math.round(FLAG.coins / 2) : FLAG.coins;
    for (let i = 0; i < coins; i++) {
      const spread = (i / Math.max(1, coins - 1) - 0.5) * 2;
      this.fx.coin(
        at.x,
        at.y,
        spread * FLAG.coinSpeed,
        -FLAG.coinSpeed * (0.7 + 0.3 * Math.abs(Math.sin(i * 1.7))),
        800,
      );
    }
    playUpgrade(2);
    this._flag(id, to);
    return this._grow(id, FLAG.growMs);
  }

  /** Takes everything off the scene (`keepBlots` leaves the blot textures a Concert that is starting may be using). */
  destroy(keepBlots: boolean): void {
    this._ahead?.destroy();
    this.bus.destroy();
    this.fx.destroy();
    this._built.colour?.destroy(!keepBlots);
    this._built.road.destroy();
    this._built.trail.destroy();
    for (const place of this._built.places.values()) place.destroy();
    this._built.container.destroy();
    removePlaceArt(this._scene);
    for (const slice of this._route.model.slices) {
      const key = SPRITE_KEYS.mapSlice(this._route.model.wide, slice.index);
      if (this._scene.textures.exists(key)) this._scene.textures.remove(key);
    }
  }

  /** Grows the colour round a place from nothing to full, with a ring going out. */
  private _grow(id: string, ms: number): Promise<void> {
    const colour = this._built.colour;
    if (!colour) return Promise.resolve();
    const grow = { v: 0 };
    colour.setGrow(id, 0);
    return new Promise((resolve) =>
      this._scene.tweens.add({
        targets: grow,
        v: 1,
        duration: ms,
        ease: 'Sine.Out',
        onUpdate: () => {
          colour.setGrow(id, grow.v);
          colour.setRing(id, grow.v);
        },
        onComplete: () => {
          colour.setRing(null);
          resolve();
        },
      }),
    );
  }

  /** The place's name, in a flag that pops over its landmark. */
  private _flag(id: string, at: Point): void {
    const name = WORLD_DEFS.find((w) => w.id === id)?.name ?? '';
    const text = this._scene.add
      .text(
        at.x,
        at.y - FLAG.rise,
        name,
        textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setScale(0);
    this._built.container.add(text);
    this._scene.tweens.add({ targets: text, scale: 1, duration: FLAG.popMs, ease: EASE.bouncy });
  }
}
