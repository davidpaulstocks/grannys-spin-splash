/**
 * What the map does in answer to the player and to a show that has just ended: which place is
 * selected (by walking up to it), what a tap means, the peek at a locked world, the play button,
 * the advance after a show and the show that starts by itself when nobody touches anything, the
 * coins in the bank, and what the music is told about each place. The scene owns the pieces and
 * the frame loop; this is its brain.
 */

import type Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../../audio/AudioBus';
import { resolveScore } from '../../audio/scores';
import { FINALE_ID } from '../../entities/world/finale.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { adManager } from '../../systems/AdManager';
import { placeRestored } from '../../systems/funnel';
import {
  allRestored,
  finaleFanfareDue,
  firstUnrestored,
  MAX_SHOW_STARS,
  nextPlace,
  placeStars,
} from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import { startRoundAfterAdGate } from '../../systems/startRound';
import type { MapSceneData, ShowSceneData } from '../../types/sceneData';
import type { BuiltMap } from './buildMap';
import type { WalkRig } from './buildWalk';
import type { MapBand, MusicPlace } from './MapBand';
import type { MapHud } from './MapHud';
import type { MapModel } from './mapModel';
import type { MapPeek } from './MapPeek';
import { playAdvance } from './MapReveal';
import type { Point } from './mapRules';
import type { MapSpace } from './MapSpace';
import { captiveOffset } from './captiveRules';
import { arrivedAt, nearestArrival, standSpot, walkBounds } from './walkRules';
import { MAP_AUTO_START_MS } from '../../systems/autoAdvance';
import { MAP_COIN_VALUE } from './walkExtras';

/** The first locked place shakes its head and opens a peek at most this often when Granny walks into the mist, ms. */
const MIST_NUDGE_EVERY_MS = 2500;

/** What the controller works with. */
export interface MapControllerDeps {
  readonly scene: Phaser.Scene;
  readonly model: MapModel;
  readonly space: MapSpace;
  readonly built: BuiltMap;
  readonly hud: MapHud;
  readonly peek: MapPeek;
  readonly band: MapBand;
  readonly data: MapSceneData;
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
  private _nudgedAt = -MIST_NUDGE_EVERY_MS;

  constructor(private readonly _d: MapControllerDeps) {}

  /** The player has touched the screen or a key: control is theirs and nothing starts by itself. */
  touch(): void {
    this.touched = true;
    this._d.hud.pulsePlay(false);
    this._d.hud.stopCountdown();
  }

  /** The first place still locked (the world half seen through thin mist), if any. */
  firstLocked(): string | null {
    return MAP_PLACES.find((p) => this._d.built.places.get(p.id)?.look === 'locked')?.id ?? null;
  }

  /** The mist over the locked places: thin over the first (with its padlock), deep over the rest, none over open ones. */
  applyFog(): void {
    const first = this.firstLocked();
    for (const [id, place] of this._d.built.places) {
      place.setFog(place.look !== 'locked' ? 0 : id === first ? 1 : 2);
    }
  }

  /** What each place says to the music: its stars, whether it is open, and its line-up. */
  musicPlaces(): MusicPlace[] {
    const save = saveManager.load();
    const first = this.firstLocked();
    return this._d.model.places.map((p) => ({
      ...p,
      stars: placeStars(save, p.id),
      open: this._d.built.places.get(p.id)?.look !== 'locked',
      firstLocked: p.id === first,
      lineup: resolveScore(p.id).lineup.length,
    }));
  }

  /** Each frame: walking up to an open place (within reach) selects it, with its ring and its name on the plate. */
  arrive(): void {
    if (this.busy) return;
    const open = this._d.model.places.filter(
      (p) => this._d.built.places.get(p.id)?.look !== 'locked',
    );
    const id = nearestArrival(this.rig.walker.position, open);
    if (id && id !== this.selected) this.select(id);
  }

  select(id: string): void {
    if (this.selected) this._d.built.places.get(this.selected)?.setSelected(false);
    this.selected = id;
    this._d.built.places.get(id)?.setSelected(true);
    this._d.hud.showPlace(id, placeStars(saveManager.load(), id));
  }

  /** The gold ring and pointer mark the next place to play; the road leads to it. */
  showNext(advancing: boolean): void {
    const { built, hud, space, model } = this._d;
    for (const [id, place] of built.places) {
      place.setNext(!advancing && id === this.next);
      // The next place's bandleader is still locked in its cage until the place has its three stars.
      const spot = model.places.find((p) => p.id === id);
      place.setCaptive(
        !advancing && id === this.next && placeStars(saveManager.load(), id) < MAX_SHOW_STARS,
        spot ? captiveOffset(model, spot) : { x: 0, y: 0 },
      );
      place.setSelected(!advancing && id === this.selected);
    }
    const promised = !advancing && built.places.get(this.next ?? '')?.look === 'open';
    built.colour?.setPromise(promised ? this.next : null);
    if (this.selected) hud.showPlace(this.selected, placeStars(saveManager.load(), this.selected));
    const next = space.point(this.next);
    if (!next || advancing) return;
    built.road.pointAt(next);
    const before = model.places[MAP_PLACES.findIndex((p) => p.id === this.next) - 1];
    if (before) built.road.show(before, next, 1);
    else built.road.hide();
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
      mist: d.built.mist,
      walker: this.rig.walker,
      camera: this.rig.camera,
      peek: d.peek,
      places: d.built.places,
      restoredId: restoredId ?? null,
      openedId: openedId ?? null,
      playedId: playedId ?? null,
      newStars: newStars ?? 0,
      touched: () => this.touched,
      refreshFog: () => this.applyFog(),
      parade: this.rig.parade,
      onCounted: (count) => d.hud.setRestored(count),
      onBand: (count, newest) => d.hud.setBand(count, newest, true),
      onOpened: (id) => {
        this.next = id;
        this.selected = id;
      },
      onDone: () => this._finishAdvance(openedId ?? null),
    });
  }

  /** A tap: a peek in view closes first; on a landmark a locked one opens its peek (or shakes), one she is at starts, another sends her walking there; elsewhere she walks to the spot. */
  tap(map: Point): void {
    const { peek, built, space, model } = this._d;
    if (peek.isOpen) {
      peek.close();
      return;
    }
    const place = [...built.places.values()].find((p) => p.contains(map.x, map.y));
    if (!place) {
      this.rig.walker.walkTo(map);
      return;
    }
    const point = space.point(place.id);
    if (place.look === 'locked' || !point) this._lockedTapped(place.id);
    else if (arrivedAt(this.rig.walker.position, point)) {
      if (place.id !== this.selected) this.select(place.id);
      this.play(place.id);
    } else this.rig.walker.walkTo(standSpot(model, point));
  }

  /** Granny walked into the mist: the first locked place shakes its head and shows its peek (not too often). */
  nudgeLocked(time: number): void {
    const first = this.firstLocked();
    if (!first || time - this._nudgedAt < MIST_NUDGE_EVERY_MS) return;
    this._nudgedAt = time;
    this._lockedTapped(first);
  }

  /** A coin picked up: a few coins into the bank (the pill follows when the coin reaches it). */
  collectCoin(): void {
    const save = saveManager.load();
    saveManager.save({ ...save, vault: save.vault + MAP_COIN_VALUE });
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
    void startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, () => this._startShow(FINALE_ID, true));
  }

  /** A play press: the music stops, then through the between-runs break to the show. */
  play(id: string): void {
    if (this.leaving || this.busy || this._d.built.places.get(id)?.look === 'locked') return;
    this.leaving = true;
    this._d.band.stop();
    void startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, () => this._startShow(id, true));
  }

  /** The advance is over: Granny goes on to the next place to play if she is not there, then waits for the player. */
  private _finishAdvance(openedId: string | null): void {
    const { model, space, built } = this._d;
    const save = saveManager.load();
    this.busy = false;
    this.showFinaleButton();
    this.next = nextPlace(save) ?? this.next;
    const mist = space.mistAlong(firstUnrestored(save));
    this.rig.walker.setBounds(walkBounds(model, mist));
    if (!openedId) built.mist.setLine(mist, true);
    if (this.next) this.selected = this.next;
    this.showNext(false);
    const next = space.point(this.next);
    if (next && !arrivedAt(this.rig.walker.position, next)) {
      this.rig.walker.followPath([standSpot(model, next)], () => this._arrived());
    } else this._arrived();
  }

  /** Granny is at the place to play after a show: the play button pulses with a bar closing over it and, if nobody touches anything, the show starts by itself (never behind a commercial break). */
  private _arrived(): void {
    if (!this.next || this.touched) return;
    this._d.hud.pulsePlay(true);
    this._d.hud.startCountdown(MAP_AUTO_START_MS);
    this._d.scene.time.delayedCall(MAP_AUTO_START_MS, () => {
      if (!this.touched && !this.leaving && !this.busy && this.next) this._startShow(this.next);
    });
  }

  /** A locked place was tapped, or Granny walked up against the mist: it shakes, and the first one opens a peek. */
  private _lockedTapped(id: string): void {
    const { built, space, peek } = this._d;
    built.places.get(id)?.shake();
    const point = space.point(id);
    if (id === this.firstLocked() && point) peek.open(id, point);
  }

  private _startShow(id: string, gated = false): void {
    if (this.leaving && !gated) return;
    this.leaving = true;
    const save = saveManager.load();
    const data: ShowSceneData = {
      worldId: id,
      grannyId: save.selectedGrannyId,
      gunId: save.selectedGunId,
      playerClicked: true,
    };
    this._d.leaveTo('ShowScene', data);
  }
}
