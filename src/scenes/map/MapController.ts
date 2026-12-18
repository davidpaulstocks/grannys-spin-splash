/**
 * What the map does in answer to the player and to a show that has just ended: which place is
 * selected (the next place unless she has walked up to a restored one), what a tap means, the play
 * button, the way back to the next place, the caged bandleaders teased beyond it, the advance
 * after a show the coins in the
 * bank, and what the music is told about each place. The scene owns the pieces and
 * the frame loop; this is its brain.
 */

import type Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../../audio/AudioBus';
import { resolveScore } from '../../audio/scores';
import { FINALE_ID } from '../../entities/world/finale.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { adManager } from '../../systems/AdManager';
import { placeRestored } from '../../systems/funnel';
import { bestOwnedIndex, placeIndexOf, powerNeed } from '../../systems/blasterNeed';
import {
  allRestored,
  finaleFanfareDue,
  MAX_SHOW_STARS,
  nextPlace,
  placeStars,
} from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import { concertActive } from '../../systems/testSave';
import { startRoundAfterAdGate } from '../../systems/startRound';
import type { MapSceneData, ShowSceneData } from '../../types/sceneData';
import type { BuiltMap } from './buildMap';
import type { WalkRig } from './buildWalk';
import type { MapBand, MusicPlace } from './MapBand';
import type { MapHud } from './MapHud';
import type { MapModel } from './mapModel';
import { playAdvance } from './MapReveal';
import type { Point } from './mapRules';
import type { MapSpace } from './MapSpace';
import { playSceneKey } from '../concert/concertRouting';
import { captiveOffset } from './captiveRules';
import { MapTease } from './MapTease';
import { placeMarkFor } from './placeStates';
import { arrivedAt, nearestArrival, standSpot } from './walkRules';
import { takeCoin } from './mapCoinRules';
import type { CoinSpot } from './walkExtras';

/** What the controller works with. */
export interface MapControllerDeps {
  readonly scene: Phaser.Scene;
  readonly model: MapModel;
  readonly space: MapSpace;
  readonly built: BuiltMap;
  readonly hud: MapHud;
  readonly band: MapBand;
  readonly data: MapSceneData;
  /** The advance after a show is over and Granny waits for the player: the BUY offer may rise. */
  readonly onSettled?: () => void;
  /** Leaves the map for another scene. */
  readonly leaveTo: (key: string, data?: object) => void;
}

export class MapController {
  /** Set once Granny and her pieces are built. */
  rig!: WalkRig;
  selected: string | null = null;
  next: string | null = null;
  leaving = false;
  touched = false;
  busy = false;
  private readonly _tease: MapTease;

  constructor(private readonly _d: MapControllerDeps) {
    this._tease = new MapTease(_d.scene, _d.model, _d.built);
  }

  /** The player has touched the screen or a key: control is theirs and the advance stops waiting. */
  touch(): void {
    this.touched = true;
  }

  /** The first place still for later (the one the music treats as half heard), if any. */
  firstLater(): string | null {
    return MAP_PLACES.find((p) => this._d.built.places.get(p.id)?.look === 'later')?.id ?? null;
  }

  /** What each place says to the music: its stars, whether it is open, and its line-up. */
  musicPlaces(): MusicPlace[] {
    const save = saveManager.load();
    const first = this.firstLater();
    return this._d.model.places.map((p) => ({
      ...p,
      stars: placeStars(save, p.id),
      open: this._d.built.places.get(p.id)?.look !== 'later',
      firstLocked: p.id === first,
      lineup: resolveScore(p.id).lineup.length,
    }));
  }

  /**
   * Each frame: walking up to a restored place or the next one selects it (its ring and its name on
   * the plate); walking away from a restored one goes back to the next place, which the plate names
   * and the play button starts unless she is standing at a restored place chosen to play again.
   */
  arrive(): void {
    if (this.busy) return;
    const here = this._d.model.places.filter(
      (p) => this._d.built.places.get(p.id)?.look !== 'later',
    );
    const id = nearestArrival(this.rig.walker.position, here);
    if (id && id !== this.selected) this.select(id);
    else if (!id && this.next && this.selected !== this.next) this.select(this.next);
  }

  select(id: string): void {
    if (this.selected) this._d.built.places.get(this.selected)?.setSelected(false);
    this.selected = id;
    this._d.built.places.get(id)?.setSelected(true);
    this._showPlate(id);
  }

  /** The gold ring, the big arrow and the trail mark the next place to play (and only that one). */
  showNext(advancing: boolean): void {
    const { built, space, model } = this._d;
    for (const [id, place] of built.places) {
      place.setNext(!advancing && id === this.next);
      // The next place's bandleader is still locked in its cage until the place has its three stars.
      const spot = model.places.find((p) => p.id === id);
      const save = saveManager.load();
      const open = !advancing && placeMarkFor(save, id) === 'caged-open';
      const caged =
        open || (!advancing && id === this.next && placeStars(save, id) < MAX_SHOW_STARS);
      if (caged || place.hasCaptive) {
        place.setCaptive(
          caged,
          spot ? captiveOffset(model, spot) : { x: 0, y: 0 },
          'cage',
          open ? placeStars(save, id) : null,
        );
        this._tease.forget(id);
      }
      place.setSelected(!advancing && id === this.selected);
    }
    const promised = !advancing && built.places.get(this.next ?? '')?.look === 'next';
    built.colour?.setPromise(promised ? this.next : null);
    if (this.selected) this._showPlate(this.selected);
    const next = space.point(this.next);
    if (!next || advancing) return;
    built.road.pointAt(next);
    built.road.hide();
  }

  /** The trail's goal: the index of the next place on the journey (null when there is none). */
  get nextIndex(): number | null {
    const i = MAP_PLACES.findIndex((p) => p.id === this.next);
    return i < 0 ? null : i;
  }

  /** The "take me back" button pressed: Granny hurries back to the next place, the camera following her. */
  goBack(): void {
    const point = this._d.space.point(this.next);
    if (!point || this.busy || this.leaving) return;
    this.rig.walker.hurryTo(standSpot(this._d.model, point));
  }

  /** The advance after a show (map/MapReveal.ts): the player sees themselves move on. */
  advance(): void {
    const d = this._d;
    this.busy = true;
    const { restoredId, openedId, playedId, newStars } = d.data;
    if (restoredId) placeRestored(restoredId);
    playAdvance({
      scene: d.scene,
      model: d.model,
      save: saveManager.load(),
      colour: d.built.colour,
      road: d.built.road,
      walker: this.rig.walker,
      places: d.built.places,
      restoredId: restoredId ?? null,
      openedId: openedId ?? null,
      playedId: playedId ?? null,
      newStars: newStars ?? 0,
      touched: () => this.touched,
      parade: this.rig.parade,
      onCounted: (count) => d.hud.setRestored(count),
      onBand: (count, newest) => d.hud.setBand(count, newest, true),
      onOpened: (id) => {
        this.next = id;
        this.selected = id;
      },
      onDone: () => this._finishAdvance(),
    });
  }

  /** A tap: on a landmark a place for later wobbles its padlock, one she is at starts, another sends her walking there; elsewhere she walks to the spot. */
  tap(map: Point): void {
    const { built, space, model } = this._d;
    const place = [...built.places.values()].find((p) => p.contains(map.x, map.y));
    if (!place) {
      this.rig.walker.walkTo(map);
      return;
    }
    const point = space.point(place.id);
    if (place.look === 'later' || !point) place.shake();
    else if (arrivedAt(this.rig.walker.position, point)) {
      if (place.id !== this.selected) this.select(place.id);
      this.play(place.id);
    } else this.rig.walker.walkTo(standSpot(model, point));
  }

  /** Each frame: the caged bandleaders of the places for later that Granny is near fade in beside them (`MapTease`). */
  tease(time: number): void {
    if (this.busy || this.leaving) return;
    this._tease.update(time, this.rig.walker.position);
  }

  /** A coin picked up: its worth into the bank and the coin marked taken in the save (the pill follows when the coin reaches it). */
  collectCoin(spot: CoinSpot): void {
    const save = saveManager.load();
    saveManager.save({
      ...save,
      vault: save.vault + spot.value,
      mapCoins: takeCoin(save.mapCoins, spot.index),
    });
  }

  /** The Grand Finale's button, when every place is restored: it pops in with a fanfare the first time, and stays. */
  showFinaleButton(): void {
    const save = saveManager.load();
    if (!allRestored(save)) return;
    const fanfare = finaleFanfareDue(save);
    this._d.hud.showFinale(fanfare);
    if (fanfare) saveManager.save({ ...save, finaleSeen: true });
  }

  /** The Grand Finale's button pressed: the music stops, then through the between-runs break to the finale's show. */
  playFinale(): void {
    if (this.leaving || this.busy) return;
    this.leaving = true;
    this._d.band.stop();
    void startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, () => this._startShow(FINALE_ID));
  }

  /** A play press: the music stops, then through the between-runs break to the show. */
  play(id: string): void {
    if (this.leaving || this.busy || this._d.built.places.get(id)?.look === 'later') return;
    this.leaving = true;
    this._d.band.stop();
    void startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, () => this._startShow(id));
  }

  /** The advance is over: Granny goes on to the next place to play if she is not there, then waits for the player. */
  private _finishAdvance(): void {
    const { model, space } = this._d;
    const save = saveManager.load();
    this.busy = false;
    this.showFinaleButton();
    this.next = nextPlace(save) ?? this.next;
    if (this.next) this.selected = this.next;
    this.showNext(false);
    const next = space.point(this.next);
    if (next && !arrivedAt(this.rig.walker.position, next)) {
      this.rig.walker.followPath([standSpot(model, next)], () => this._arrived());
    } else this._arrived();
    this._d.onSettled?.();
  }

  /** Granny is at the place to play after a show: the play button swells and settles, and nothing starts until the player presses it (or taps the place). */
  private _arrived(): void {
    if (this.next) this._d.hud.pulsePlay(true);
  }

  /** The plate names a place: a restored one with the stars it earned, the next one with none. */
  private _showPlate(id: string): void {
    const place = this._d.built.places.get(id);
    const save = saveManager.load();
    const index = placeIndexOf(id);
    this._d.hud.showPlace(
      id,
      placeStars(save, id),
      place?.look === 'done' || (place?.look === 'next' && placeStars(save, id) > 0),
      index < 0 ? null : powerNeed(bestOwnedIndex(save), index),
    );
  }

  private _startShow(id: string): void {
    const save = saveManager.load();
    const data: ShowSceneData = {
      worldId: id,
      grannyId: save.selectedGrannyId,
      gunId: save.selectedGunId,
      playerClicked: true,
    };
    this._d.leaveTo(playSceneKey(concertActive() && id !== FINALE_ID), data);
  }
}
