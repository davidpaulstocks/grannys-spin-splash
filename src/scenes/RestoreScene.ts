/**
 * The Colour-In Tour (docs/FINAL_STRATEGY.md): a place faded to pencil and silenced, brought back
 * with water a few musicians at a time. This scene owns only the frame loop and the wiring; the
 * pieces are the twelve modules under `restore/`, built through `restore/restoreKit.ts` and run in
 * the order of `restore/restoreFrame.ts`. Modelled on ConcertScene: init, an art gate, build,
 * update, begin, pause, shutdown. Poki: gameplayStart on the first input (through `armPlayStart`),
 * gameplayStop on a pause, at the bus and on leaving; every call goes through the poki wrapper.
 */

import Phaser from 'phaser';

import { audioBus } from '../audio/AudioBus';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { waterSound } from '../audio/WaterSound';
import { DEFAULT_GRANNY_ID } from '../entities/granny/granny.data';
import { DEFAULT_GUN_ID, GUN_DEFS } from '../entities/gun/gun.data';
import type { GunDef } from '../entities/gun/gun.types';
import { showWorldFor } from '../entities/world/finale.data';
import type { WorldDef } from '../entities/world/world.types';
import { drawWorldBackground } from '../entities/world/worldBackgrounds';
import { hideLoadingScreen } from '../systems/loadingScreen';
import { saveManager } from '../systems/SaveManager';
import { pageSearch, restorePlaceLink } from '../systems/testSave';
import { gateConcertArt } from './concert/concertGate';
import { PAUSE_FADE_MS } from './concert/concertPlay.data';
import { AD_MUTE_HOOKS } from '../audio/AudioBus';
import { adManager } from '../systems/AdManager';
import { bindPauseHandlers } from './game/pauseHandlers';
import type { RestoreDebugHooks, RestoreRun } from './restore/restore.types';
import { makeRestoreDebugHooks } from './restore/restoreDebugHooks';
import { runRestoreFrame } from './restore/restoreFrame';
import {
  buildRestoreKit,
  destroyRestoreKit,
  startRestoreKit,
  type RestoreKit,
} from './restore/restoreKit';
import { queueRestoreArt } from './restore/restoreLoad';
import { beginRestoreVisit, resumedStarted } from './restore/restoreResume';
import { takeRide } from './restore/restoreRide';
import {
  RESTORE_SCENE,
  restoreMenusOpen,
  restorePlaceFor,
  type RestoreSceneData,
} from './restore/restoreRouting';
import { tryMapMoment } from './restore/interlude/startMapMoment';
import { prefetchMapMoment } from './restore/interlude/mapMomentLoad';
import { openRestoreSession, type RestoreSession } from './restore/restoreSession';
import { newRestoreRun, placeRecord } from './restore/restoreState';
import { startPlay, stopPlay } from './show/showState';

export class RestoreScene extends Phaser.Scene {
  private _world!: WorldDef;
  private _grannyId = DEFAULT_GRANNY_ID;
  private _gun!: GunDef;
  private _carried = false;
  private _kit: RestoreKit | null = null;
  private _run: RestoreRun | null = null;
  private _session: RestoreSession | null = null;

  constructor() {
    super(RESTORE_SCENE);
  }

  /** Resolves the place (the one asked for, else the tour's current one), Granny and the blaster. */
  init(data: Partial<RestoreSceneData>): void {
    // A restart keeps this object: nothing old may be stepped while the art gate waits.
    this._kit = null;
    this._run = null;
    this._session = null;
    const save = saveManager.load();
    const worldId = data.worldId ?? restorePlaceFor(save, restorePlaceLink(pageSearch()));
    this._world = showWorldFor(worldId);
    this._grannyId = data.grannyId ?? save.selectedGrannyId ?? DEFAULT_GRANNY_ID;
    const id = data.gunId ?? save.selectedGunId ?? DEFAULT_GUN_ID;
    const gun = GUN_DEFS.find((g) => g.id === id) ?? GUN_DEFS[0];
    if (gun) this._gun = gun;
    this._carried = data.carried === true;
  }

  /** Nothing is awaited here: the art is fetched behind the Concert's hard time cap (concert/concertGate.ts). */
  create(): void {
    gateConcertArt(
      this,
      () => queueRestoreArt(this, this._world.id, this._gun, this._grannyId),
      () => this._build(),
    );
  }

  /** Builds the place with whatever art has arrived; the rest stays a baked stand-in. */
  private _build(): void {
    const save = saveManager.load();
    const run = newRestoreRun({
      placeId: this._world.id,
      firstEver: !save.hasPlayed,
      blaster: this._gun,
      record: placeRecord(save, this._world.id),
    });
    this._run = run;
    drawWorldBackground(this, run.placeId);
    const kit = buildRestoreKit({
      scene: this,
      world: this._world,
      run,
      grannyId: this._grannyId,
      onPause: () => this._pauseGame(),
      goTo: (placeId) => this._goTo(placeId),
    });
    this._kit = kit;
    beginRestoreVisit(run.placeId); // a turn of the phone carries the visit across
    startRestoreKit(kit);
    this._session = openRestoreSession(kit);
    kit.bus.on('leaderBack', () => prefetchMapMoment(this, saveManager.load(), run.placeId));
    kit.input.on('first-input', () => this._begin());
    kit.input.on('pause', () => this._pauseGame());
    bindPauseHandlers(
      this,
      () => kit.input.resetPointerState(),
      () => {
        kit.input.resetPointerState();
        run.live = run.wasLive;
        kit.bus.emit('resume');
      },
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());
    hideLoadingScreen();
    if (this._carried || resumedStarted()) this._begin();
  }

  override update(time: number, delta: number): void {
    const kit = this._kit;
    if (!kit || !this._run || this._run.leaving) return;
    runRestoreFrame(kit.ports, time, delta);
    this._session?.update(time, delta);
  }

  /** The first input anywhere (or arrival by bus): the save notes this player has played, and Poki is told. */
  private _begin(): void {
    const run = this._run;
    const kit = this._kit;
    if (!run || !kit || run.started) return;
    run.started = true;
    kit.bus.emit('firstInput');
    const save = saveManager.load();
    if (!save.hasPlayed) saveManager.save({ ...save, hasPlayed: true });
    // Moving the pointer is the first input: Poki is told at once, with no timer of ours.
    if (!this.scene.isPaused() && !run.leaving) startPlay(run);
  }

  /** ESC or the pause button: a real scene pause. */
  private _pauseGame(): void {
    const run = this._run;
    if (!run || run.leaving || this.scene.isPaused()) return;
    run.wasLive = run.live;
    stopPlay(run);
    this._kit?.bus.emit('pause');
    audioBus.fadeOut(PAUSE_FADE_MS);
    audioOrchestra.stop();
    waterSound.setFiring(false);
    this.scene.pause();
    // Resume and sound only until three places are done.
    this.scene.launch('PauseScene', {
      gameplayLive: run.wasLive,
      sceneKey: RESTORE_SCENE,
      menus: restoreMenusOpen(saveManager.load()),
    });
  }

  /** The bus leaves for `placeId`: Poki is told play stopped, and the scene starts again there. */
  private _goTo(placeId: string): void {
    const run = this._run;
    if (!run || run.leaving) return;
    run.leaving = true;
    stopPlay(run);
    this._session?.flush();
    const data: RestoreSceneData = {
      worldId: placeId,
      grannyId: this._grannyId,
      gunId: run.blaster.id,
      carried: true,
    };
    // The one-time map moment, after the third place, takes the ride's place (no ad before it).
    if (tryMapMoment(this, run.placeId, placeId, data)) return;
    // A commercial break at the bus from the second ride on, then the next place.
    void takeRide(adManager, AD_MUTE_HOOKS).then(() => {
      if (this.sys.isActive()) this.scene.restart(data);
    });
  }

  private _shutdown(): void {
    this._session?.close();
    this._session = null;
    if (this._run) {
      this._run.leaving = true;
      stopPlay(this._run);
    }
    if (this._kit) destroyRestoreKit(this._kit);
    this._kit = null;
    waterSound.setFiring(false);
  }

  /** Dev tools: the console's hands (restore/restoreDebugHooks.ts); null until the place is built. */
  debugHooks(): RestoreDebugHooks | null {
    return this._kit ? makeRestoreDebugHooks(this._kit) : null;
  }
}
