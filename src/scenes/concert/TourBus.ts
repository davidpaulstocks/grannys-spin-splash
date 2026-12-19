/**
 * The tour bus (reports/Breakthrough strategy.md, B7, and the owner's prize path): a short overlay
 * between two places that shows the bus travelling on the real painted adventure map. It fades in
 * on the place just restored (in colour, its freed bandleader popping up and waving, then hopping
 * aboard), the camera glides along the road with the bus (Granny and the freed helpers on its open
 * deck, wheels turning, exhaust puffing, a dotted road lighting behind it) past the places in
 * between, and on arrival the next place colours in under its name with a ding. When a big prize
 * waits, the bus stops at a chest on the road, which bursts open, before driving on. The ride is
 * about six and a half seconds the first time (four and a half after) and a tap speeds it up
 * once the first second (the first ride's first three) has passed. The next place's Concert starts under the overlay
 * (its pictures fetched since the first padlock), so no blank frame is seen; if it is not ready
 * when the ride ends, the loading screen stands in. Poki: gameplay was stopped as the bus was
 * called; a commercial break is asked for from a session's second ride; gameplay starts again as
 * the overlay clears. (The bus pieces are in `bus/`.)
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { AD_MUTE_HOOKS } from '../../audio/AudioBus';
import { bandleaderFor } from '../../entities/bandleader/bandleader.data';
import { queueGrannyPoses } from '../../entities/granny/grannyArtLoader';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { adManager } from '../../systems/AdManager';
import { busSkipped } from '../../systems/funnel';
import { saveManager } from '../../systems/SaveManager';
import { COLOUR } from '../../utils/colour';
import { queuePicture } from '../../utils/onDemandArt';
import { ensureMapProps } from '../map/placeArt';
import { queueCagePictures } from '../show/cageArt';
import { LoadingScreen } from '../../ui/LoadingScreen';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH } from '../../utils/view';
import { BUS_WAIT_MAX_MS, TOUR_BUS_SCENE } from './bus.data';
import { BusMapStage } from './bus/BusMapStage';
import { BusToGo } from './bus/BusToGo';
import { BUS_TOP_ART, BUS_TOP_READY, FLAG, MAP_DEPTH, SKIP_SPEED } from './bus/busMap.data';
import { routeFor, routePictures } from './bus/busMapLoad';
import type { BusRoute } from './bus/busMapRoute';
import { ridePhases, skipAllowed } from './bus/busTimeline';
import { bakeBusArt, busPictures } from './busArt';
import type { TourBusData } from './busDeparture';
import { busBreakDue, busPlan, type BusPlan } from './busRules';
import { openRecordPrize } from './bus/busOpenPrize';
import { aheadPlan } from './path/anticipationRules';
import { lingerMs, placeNumber } from './complete/completeRules';
import { RideExtras } from './complete/RideExtras';
import { CONCERT_SCENE } from './concertRouting';
import { nextPlaceId } from './concertRules';

/** Rides taken in this session (the page's life): the first never asks for a commercial break. */
let ridesThisSession = 0;

const READY_POLL_MS = 60;
/** The loading screen only shows if the next place is still not ready after this long. */
const LOADING_AFTER_MS = 250;

export class TourBus extends Phaser.Scene {
  private _fromId = '';
  private _plan: BusPlan = { chest: false, toGo: 0 };
  private _route: BusRoute | null = null;
  private _stage: BusMapStage | null = null;
  private _extras: RideExtras | null = null;
  private _pill!: BusToGo;
  private _nextReady = false;
  private _dt = 0;
  /** A tap speeds the ride up, except while the Gold Record plays (its own taps are for it). */
  private _holdSpeed = false;
  /** The first ride of a session is slower and cannot be skipped in its first seconds. */
  private _first = false;
  private _startedAt = 0;

  constructor() {
    super(TOUR_BUS_SCENE);
  }

  init(data: Partial<TourBusData>): void {
    this._fromId = data.fromId ?? MAP_PLACES[0]?.id ?? '';
    this._nextReady = false;
    this._holdSpeed = false;
    this._first = ridesThisSession === 0;
    this._startedAt = 0;
    this._stage = null;
    this._extras = null;
    this._plan = busPlan(saveManager.load());
    this._route = routeFor(this._fromId, this._plan.chest);
  }

  /** Fetches whatever the ride needs that is not here yet: the map panels along the road, the bus and chest, the riders. */
  preload(): void {
    const save = saveManager.load();
    queueGrannyPoses(this, save.selectedGrannyId);
    for (const p of this._route ? routePictures(this._route) : [])
      queuePicture(this, p.key, p.path);
    for (const p of busPictures()) queuePicture(this, p.key, p.path);
    if (BUS_TOP_READY) queuePicture(this, BUS_TOP_ART.key, BUS_TOP_ART.path);
    const leader = bandleaderFor(this._fromId);
    if (leader) queuePicture(this, leader.spriteKey, leader.path);
    // The next place's caged bandleader is the ride's cliffhanger.
    const nextId = nextPlaceId(this._fromId);
    const captive = nextId === null ? undefined : bandleaderFor(nextId);
    if (captive) queuePicture(this, captive.sadKey, captive.sadPath);
    queueCagePictures(this);
    queuePicture(
      this,
      SPRITE_KEYS.mapObject('chest_closed'),
      SPRITE_KEYS.mapObjectPath('chest_closed'),
    );
  }

  create(): void {
    this.scene.bringToTop();
    this.add
      .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud)
      .setOrigin(0)
      .setDepth(MAP_DEPTH.sky);
    this.cameras.main.setAlpha(0);
    this._pill = new BusToGo(this);
    this.input.on('pointerdown', () => {
      if (!this._holdSpeed && skipAllowed(this.time.now - this._startedAt, this._first))
        this._speedUp();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this._extras?.destroy();
      this._stage?.destroy(true);
    });
    void this._ride().catch(() => this._finish());
  }

  override update(_time: number, delta: number): void {
    this._dt = delta;
    this._stage?.update(this.time.now, delta);
  }

  /** A tap makes the rest of the ride run fast. */
  private _speedUp(): void {
    busSkipped(this._fromId);
    this.tweens.timeScale = SKIP_SPEED;
    this.time.timeScale = SKIP_SPEED;
  }

  /** The whole ride, start to finish. */
  private async _ride(): Promise<void> {
    const route = this._route;
    const save = saveManager.load();
    if (!route) return this._finish();
    // The place-complete beat fills the first phase: long for the first place, crisp after.
    const phases = {
      ...ridePhases(this._plan.chest, this._first),
      linger: lingerMs(placeNumber(this._fromId)),
    };
    this._startedAt = this.time.now;
    bakeBusArt(this);
    ensureMapProps(this);
    const stage = new BusMapStage(this, save, route, this._fromId, nextPlaceId(this._fromId));
    this._stage = stage;
    if (this._plan.chest) stage.addChest();
    const ahead = aheadPlan(this._plan);
    if (ahead.mystery) stage.addMystery(ahead.oneMore);
    if (route.toIsPlace) stage.teaseNext();
    await this._fade(1, phases.fadeIn);
    // The Concert underneath need not be drawn while the overlay stands over it.
    this.scene.get(CONCERT_SCENE).sys.setVisible(false);
    ridesThisSession += 1;
    if (busBreakDue(ridesThisSession)) await adManager.playCommercialBreak(AD_MUTE_HOOKS);
    stage.begin();
    this._extras = new RideExtras(
      this,
      stage,
      route,
      this._fromId,
      this._plan.chest,
      phases.linger,
    );
    this._extras.begin();
    await this._wait(phases.linger);
    if (!this._plan.chest) this._pill.show(this._plan.toGo);
    stage.hopAboard();
    if (route.stopAt !== null) {
      await this._drive(0, route.stopAt, phases.toChest);
      await this._openPrize(stage);
      await stage.clearChest();
      this._pill.show(this._plan.toGo);
      await this._drive(route.stopAt, 1, phases.drive);
    } else {
      await this._drive(0, 1, phases.drive);
    }
    if (route.toIsPlace) {
      this._extras?.arrive();
      await stage.arrive();
      this._startNext();
      await this._wait(Math.max(0, phases.arrive - FLAG.growMs));
    } else {
      stage.destroy(false);
      this._stage = null;
      this._startNext();
    }
    await this._waitForNext();
    // The player never stopped playing: Poki is told gameplay is on again as the overlay clears.
    if (nextPlaceId(this._fromId) !== null) {
      (this.scene.get(CONCERT_SCENE) as { begin?: () => void }).begin?.();
    }
    await this._fade(0, phases.fadeOut);
    this.scene.stop();
  }

  /** The ride could not be shown: the next place starts at once under a plain screen. */
  private async _finish(): Promise<void> {
    this._startNext();
    await this._waitForNext();
    if (nextPlaceId(this._fromId) !== null) {
      (this.scene.get(CONCERT_SCENE) as { begin?: () => void }).begin?.();
    }
    this.cameras.main.setAlpha(1);
    await this._fade(0, ridePhases(false, this._first).fadeOut);
    this.scene.stop();
  }

  /** The next place's Concert starts under the overlay (the map after the last place). */
  private _startNext(): void {
    const next = nextPlaceId(this._fromId);
    const concert = this.scene.get(CONCERT_SCENE);
    const key = next === null ? 'MapScene' : CONCERT_SCENE;
    this.scene.get(key).events.once(Phaser.Scenes.Events.CREATE, () => {
      this._nextReady = true;
    });
    concert.sys.setVisible(true);
    if (next === null) concert.scene.start('MapScene');
    else concert.scene.restart({ worldId: next });
    this.scene.bringToTop();
  }

  /** Resolves when the next scene has been built; the loading screen shows if that takes a moment. */
  private _waitForNext(): Promise<void> {
    const started = this.time.now;
    let screen: LoadingScreen | null = null;
    return new Promise((resolve) => {
      const poll = this.time.addEvent({
        delay: READY_POLL_MS,
        loop: true,
        callback: () => {
          const waited = this.time.now - started;
          if (this._nextReady || waited >= BUS_WAIT_MAX_MS) {
            poll.remove();
            screen?.destroy();
            resolve();
          } else if (!screen && waited >= LOADING_AFTER_MS) {
            screen = new LoadingScreen(this, MAP_DEPTH.loading);
          }
        },
      });
    });
  }

  /** The bus has stopped at the chest: it turns into a Gold Record that bursts open, and its prize is shown (a blaster gets its reveal). */
  private _openPrize(stage: BusMapStage): Promise<void> {
    return openRecordPrize(this, stage, {
      hold: (on) => {
        this._holdSpeed = on;
        if (on) {
          this.tweens.timeScale = 1;
          this.time.timeScale = 1;
        }
      },
    });
  }

  private _wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  private _fade(alpha: number, ms: number): Promise<void> {
    return new Promise((resolve) =>
      this.tweens.add({
        targets: this.cameras.main,
        alpha,
        duration: ms,
        onComplete: () => resolve(),
      }),
    );
  }

  /** The bus drives from progress `from` to `to` along the road in `ms`; the camera follows. */
  private _drive(from: number, to: number, ms: number): Promise<void> {
    const stage = this._stage;
    if (!stage) return Promise.resolve();
    const run = { p: from };
    return new Promise((resolve) =>
      this.tweens.add({
        targets: run,
        p: to,
        duration: ms,
        ease: 'Sine.InOut',
        onUpdate: () => {
          stage.bus.setProgress(run.p, this._dt);
          stage.follow(run.p);
          this._extras?.drive(run.p);
        },
        onComplete: () => resolve(),
      }),
    );
  }
}
