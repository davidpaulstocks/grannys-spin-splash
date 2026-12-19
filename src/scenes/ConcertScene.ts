/**
 * The Never-Ending Concert (reports/Breakthrough strategy.md, section 7.2): one place, no clock,
 * acts or count-in. The water flows from the first frame, a press blasts, the band opens at the
 * place's saved seats and grows a musician at a time, and every instrument pays into a bank saved
 * every two seconds. This scene owns the frame loop and the wiring; the pieces are in `concert/`
 * and `show/`. Poki: gameplayStart on the first input, gameplayStop on a pause or on leaving.
 */

import Phaser from 'phaser';

import { audioBus } from '../audio/AudioBus';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { resolveScore } from '../audio/scores';
import { waterSound } from '../audio/WaterSound';
import { GAME_WIDTH } from '../config';
import { DEFAULT_GRANNY_ID } from '../entities/granny/granny.data';
import { queueGrannyPoses } from '../entities/granny/grannyArtLoader';
import { talentsFor } from '../entities/granny/talents';
import { DEFAULT_GUN_ID, GUN_DEFS } from '../entities/gun/gun.data';
import type { GunDef } from '../entities/gun/gun.types';
import { queueGunArt } from '../entities/gun/gunArtLoader';
import { gunAtLevel, gunLevelIn } from '../entities/gun/gunLevels';
import { showWorldFor } from '../entities/world/finale.data';
import { DEFAULT_WORLD_ID } from '../entities/world/world.data';
import type { WorldDef } from '../entities/world/world.types';
import { queueHelperFace } from './concert/helperFace';
import { queueUiArt } from './concert/uiArt';
import { drawWorldBackground, preloadWorldBackground } from '../entities/world/worldBackgrounds';
import { saveManager } from '../systems/SaveManager';
import type { ShowSceneData } from '../types/sceneData';
import { takeSeat, warmOpening } from './concert/concertBand';
import { loadCappedSave } from './concert/bankCap';
import { BuyBar } from './concert/BuyBar';
import { PaintPicker } from './concert/PaintPicker';
import { leaveByBus } from './concert/busDeparture';
import { ConcertBank } from './concert/ConcertBank';
import { buyBlaster } from './concert/concertPurchase';
import {
  makeConcertDebugHooks,
  type ConcertBuyKind,
  type ConcertDebugHooks,
} from './concert/concertDebugHooks';
import { CONCERT_ECONOMY } from './concert/concertEconomy';
import { newConcertRun, runConcertFrame, type ConcertRun } from './concert/concertFrame';
import { buildConcertKit, type ConcertKit } from './concert/concertKit';
import { ConcertHud } from './concert/ConcertHud';
import { PROMISE_FLASH } from './concert/concertOpening.data';
import { PromiseFlash } from './concert/PromiseFlash';
import { promiseDue } from './concert/promiseFlashRules';
import { ConcertExtras } from './concert/ConcertExtras';
import { ConcertPadlocks } from './concert/ConcertPadlocks';
import { PAUSE_FADE_MS } from './concert/concertPlay.data';
import { CONCERT_SCENE } from './concert/concertRouting';
import { seatsFor } from './concert/concertRules';
import { beginVisit, freshLaunch, snapshotOnTurn } from './concert/resume/concertResume';
import { currentPlaceId, isComplete, placeState } from './concert/concertState';
import { menusOpen } from './concert/surprise/menuRules';
import { bindPauseHandlers } from './game/pauseHandlers';
import { concertReady, queueSeatIcons, showConcertLoading } from './concert/concertLoad';
import { closeShowMusic, openShowMusic } from './show/showMusic';
import { queueShowPictures } from './show/showPictures';
import { armPlayStart } from './concert/gestureStart';
import { startPlay, stopPlay } from './show/showState';
import { seatPans } from './show/ShowWall';

export class ConcertScene extends Phaser.Scene {
  private _world!: WorldDef;
  private _grannyId = DEFAULT_GRANNY_ID;
  private _gun!: GunDef;
  private _kit!: ConcertKit;
  private _run!: ConcertRun;
  private _bank!: ConcertBank;
  private _hud!: ConcertHud;
  private _extras!: ConcertExtras;
  private _bar!: BuyBar;
  private _padlocks!: ConcertPadlocks;
  private _paints!: PaintPicker;

  constructor() {
    super(CONCERT_SCENE);
  }

  /** Resolves the place (the one asked for, else the player's current one), Granny and the blaster. */
  init(data: Partial<ShowSceneData>): void {
    const save = loadCappedSave(saveManager, CONCERT_ECONOMY);
    this._world = showWorldFor(data.worldId ?? currentPlaceId(save) ?? DEFAULT_WORLD_ID);
    beginVisit(this._world.id); // a turn of the phone carries the band across (concert/resume)
    this._grannyId = data.grannyId ?? save.selectedGrannyId ?? DEFAULT_GRANNY_ID;
    const id = data.gunId ?? save.selectedGunId ?? DEFAULT_GUN_ID;
    const base = GUN_DEFS.find((g) => g.id === id) ?? GUN_DEFS[0];
    if (!base) return;
    // Every coin the band pays is scaled for the place through the blaster's coin boost, as the show's is.
    const gun = gunAtLevel(base, gunLevelIn(save.gunLevels, base.id));
    this._gun = { ...gun, coinBoost: gun.coinBoost * CONCERT_ECONOMY.incomeScale(this._world.id) };
  }

  /** The blaster's picture, the bandleader's and the place's painting must be in before create(); a loading bar shows meanwhile. */
  preload(): void {
    const save = saveManager.load();
    const complete = isComplete(save, this._world.id);
    queueGunArt(this, [this._gun.id]);
    queueGrannyPoses(this, this._grannyId);
    queueShowPictures(this, this._world.id, complete, complete, this._gun.id, this._gun.rarity);
    preloadWorldBackground(this, this._world.id);
    queueUiArt(this);
    queueHelperFace(this, save);
    queueSeatIcons(this, this._world.id);
    showConcertLoading(this);
  }

  create(): void {
    const save = saveManager.load();
    const placeId = this._world.id;
    const opening = placeState(save, placeId);
    const total = seatsFor(placeId);
    const run = newConcertRun(placeId, total, resolveScore(placeId).bpm, opening.padlocks);
    this._run = run;
    drawWorldBackground(this, placeId);
    const kit = buildConcertKit({
      scene: this,
      world: this._world,
      grannyId: this._grannyId,
      talents: talentsFor(this._grannyId),
      gun: this._gun,
      seats: opening.seats,
      totalSeats: total,
      padlocks: () => run.padlocks,
      complete: isComplete(save, placeId),
      firstEver: freshLaunch(save),
      onPause: () => this._pauseGame(),
    });
    this._kit = kit;
    this._bank = new ConcertBank(saveManager, () => kit.pay.coins);
    this._bar = new BuyBar({
      scene: this,
      world: this._world,
      input: kit.input,
      ghost: kit.ghost,
      crate: kit.crate,
      bank: this._bank,
      economy: CONCERT_ECONOMY,
      run,
      seated: () => kit.wall.spinners.length,
      counter: () => ({ x: kit.counter.x, y: kit.counter.y }),
      buy: (kind) => this.buy(kind),
      blocked: () => this._padlocks?.frozen === true || this._padlocks?.inClimax === true,
    });
    warmOpening(kit);
    this._hud = new ConcertHud({
      scene: this,
      worldId: placeId,
      counter: kit.counter,
      padlocks: run.padlocks,
    });
    if (promiseDue(PROMISE_FLASH, freshLaunch(save)))
      new PromiseFlash(kit, opening.seats, total, run);
    this._extras = new ConcertExtras(kit, run, this._bank, save, this._gun);
    PaintPicker.apply();
    this._paints = new PaintPicker(this, kit.paint);
    kit.leader?.setActs(opening.padlocks);
    kit.input.on('first-input', () => this._begin());
    kit.input.on('play-now', () => this._begin()); // a phone plays from the first frame (touch/ConcertTouch)
    kit.input.on('pause', () => this._pauseGame());
    const [scene, bank, world] = [this, this._bank, this._world];
    const onFreed = (): void => leaveByBus(this, run, bank);
    this._padlocks = new ConcertPadlocks({
      scene,
      kit,
      run,
      bank,
      store: saveManager,
      world,
      onFreed,
    });
    this._extras.busy = () => this._padlocks.inClimax || this._padlocks.frozen;
    kit.meter.on('full', () => this._padlocks.fullBand(this.time.now));
    kit.meter.on('miniHigh', () => {
      audioOrchestra.onFrenzyNear();
      kit.lights.hintMissing();
    });
    // The band's bed and hum are ready from the first frame; the browser lets them sound on the first press.
    openShowMusic(placeId, seatPans(this._world, total, GAME_WIDTH));
    bindPauseHandlers(
      this,
      () => {
        kit.input.resetPointerState();
        kit.fire.showCursor();
      },
      () => {
        kit.input.resetPointerState();
        run.live = run.wasLive;
      },
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());
    concertReady();
  }

  override update(time: number, delta: number): void {
    if (this._run.leaving || this._kit.juice.frozen(time) || this._padlocks.frozen) return;
    runConcertFrame(this._kit, this._run, this._bank, time, delta);
    this._hud.update(delta, this._bank.coins, this._run.padlocks);
    this._extras.update(delta);
    this._bar.update(delta);
    this._paints.update(time, delta);
  }

  /** The tour bus has arrived from the last place: play carries on (Poki is told) without waiting for a press. */
  begin(): void {
    this._begin();
  }

  /** One more musician on stage, for nothing (a prize, the dev tools): saved; true when one was added. */
  addSeat(): boolean {
    return this._takeSeat(false);
  }

  /** Buys from the bank, as the buy bar does (without the pour); 'seat' or 'blaster'; true when bought. */
  buy(kind: ConcertBuyKind): boolean {
    const bought =
      kind === 'seat'
        ? this._takeSeat(true)
        : buyBlaster({
            kit: this._kit,
            bank: this._bank,
            store: saveManager,
            economy: CONCERT_ECONOMY,
            placeId: this._run.placeId,
          });
    if (bought) this._extras.bought(kind);
    return bought;
  }

  private _takeSeat(charge: boolean): boolean {
    return takeSeat({
      kit: this._kit,
      bank: this._bank,
      store: saveManager,
      economy: CONCERT_ECONOMY,
      placeId: this._run.placeId,
      totalSeats: this._run.totalSeats,
      charge,
    });
  }

  /** The first input anywhere: Poki is told gameplay has begun, and the save that this player has played. */
  private _begin(): void {
    const run = this._run;
    if (run.started) return;
    run.started = true;
    const save = saveManager.load();
    if (!save.hasPlayed) saveManager.save({ ...save, hasPlayed: true });
    armPlayStart(this, () => {
      if (!this.scene.isPaused() && !run.leaving) startPlay(run);
    });
  }

  /** ESC or the pause button: a real scene pause, the bank saved first. */
  private _pauseGame(): void {
    const run = this._run;
    if (run.leaving || this.scene.isPaused()) return;
    this._bank.flush();
    run.wasLive = run.live;
    stopPlay(run);
    audioBus.fadeOut(PAUSE_FADE_MS);
    audioOrchestra.stop();
    waterSound.setFiring(false);
    this.scene.pause();
    const menus = menusOpen(saveManager.load());
    this.scene.launch('PauseScene', { gameplayLive: run.wasLive, sceneKey: CONCERT_SCENE, menus });
  }

  private _shutdown(): void {
    this._bank.flush();
    snapshotOnTurn(this._run.placeId, this._kit.wall.spinners);
    stopPlay(this._run);
    this._kit.input.destroy();
    this._kit.fire.showCursor();
    this._kit.bloom?.destroy();
    this._kit.leader?.destroy();
    this._kit.drylings.destroy();
    this._kit.menace.destroy();
    audioOrchestra.stop();
    closeShowMusic();
    waterSound.setFiring(false);
  }

  /** Dev tools: the console's hands (concert/concertDebugHooks.ts). */
  debugHooks(): ConcertDebugHooks {
    return makeConcertDebugHooks(
      this._kit,
      this._run,
      this._bank,
      (kind) => this.buy(kind),
      this._extras,
      this._bar,
      (id) => this._paints.grant(id),
    );
  }
}
