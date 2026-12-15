/**
 * The Show (docs/DRY_SPELL_PLAN.md section 2): one place, three acts, the band growing to the full
 * Grand Concert, colour bleeding back wherever the water lands. This scene owns the frame loop and
 * the wiring; the pieces are in `show/`. Poki: gameplayStart on GO, gameplayStop at the end or a pause.
 */

import Phaser from 'phaser';
import { queueGrannyPoses } from '../entities/granny/grannyArtLoader';

import { audioBus } from '../audio/AudioBus';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { resolveScore } from '../audio/scores';
import { waterSound } from '../audio/WaterSound';
import { GAME_WIDTH, LOW_POWER } from '../config';
import { DEFAULT_GRANNY_ID } from '../entities/granny/granny.data';
import type { GrannyTalents } from '../entities/granny/granny.types';
import { playRoundIntro, type RoundIntro } from '../entities/granny/roundIntro';
import { NO_TALENTS, talentsFor } from '../entities/granny/talents';
import { queueGunArt } from '../entities/gun/gunArtLoader';
import { DEFAULT_GUN_ID, GUN_DEFS } from '../entities/gun/gun.data';
import type { GunDef } from '../entities/gun/gun.types';
import { gunAtLevel, gunLevelIn } from '../entities/gun/gunLevels';
import { payScaledGun } from './show/payScale';
import { MAX_SPINNER_SPEED } from '../entities/spinner/spinner.data';
import type { WorldDef } from '../entities/world/world.types';
import { drawWorldBackground, preloadWorldBackground } from '../entities/world/worldBackgrounds';
import { showStarted } from '../systems/funnel';
import { holdForPictures } from '../utils/artGate';
import { COLOUR } from '../utils/colour';
import { showLoadingBar } from './map/mapLoading';
import { PREFETCH_AHEAD_MS, leaveArt, prefetchAhead } from './show/placeArtFor';
import { saveManager } from '../systems/SaveManager';
import { armAndCelebrate } from './show/NewBlasterFlourish';
import { isFirstShowEver, isFreed, isRestored } from '../systems/Journey';
import type { MapSceneData, ShowSceneData } from '../types/sceneData';
import { CountIn } from './game/CountIn';
import { bindPauseHandlers } from './game/pauseHandlers';
import { FinaleStage } from './show/FinaleStage';
import { queueFinalePictures, queueShowPictures } from './show/showPictures';
import { FINALE_BACKDROP_ID, isFinale, showWorldFor } from '../entities/world/finale.data';
import { buildShowKit, type ShowKit } from './show/showKit';
import { showMemory } from './show/showMemory';
import { actSizes, fullBand, isEased, meanCharge } from './show/showRules';
import { timeScaleFor } from './show/showClock';
import { touchEaseFor } from './show/touchEase';
import { feedOrchestra } from './show/showAudio';
import { closeShowMusic, openShowMusic } from './show/showMusic';
import { rampFor } from './show/journeyRamp';
import { blasterFillFor } from '../systems/blasterNeed';
import { feedHud, runControls, runExtras, runShow, updateBand } from './show/showFrame';
import { showDebugState } from './show/showDebugState';
import { makeShowDebugHooks, type ShowDebugHooks } from './show/showDebugHooks';
import { ShowFlow } from './show/ShowFlow';
import {
  isPlaying,
  newShowState,
  startPlay,
  stopPlay,
  type ShowDebugState,
  type ShowState,
} from './show/showState';
import { seatPans } from './show/ShowWall';

/** The water is endless in a show (the water bar is the clock): the tank is refilled under this share. */
const TANK_REFILL_BELOW = 0.25;

export class ShowScene extends Phaser.Scene {
  private _world!: WorldDef;
  private _grannyId = DEFAULT_GRANNY_ID;
  private _talents: GrannyTalents = NO_TALENTS;
  private _gun!: GunDef;
  private _playerClicked = false;
  /** The Grand Finale: all the bandleaders on one stage. */
  private _finale = false;
  private _stage: FinaleStage | null = null;
  private _kit!: ShowKit;
  private _flow!: ShowFlow;
  private _countIn!: CountIn;
  private _intro: RoundIntro | null = null;
  private _state: ShowState = newShowState();

  constructor() {
    super('ShowScene');
  }

  /** Resolves the place, Granny and blaster. */
  init(data: Partial<ShowSceneData>): void {
    this._playerClicked = data.playerClicked === true;
    this._finale = isFinale(data.worldId);
    this._world = showWorldFor(data.worldId);
    this._grannyId = data.grannyId ?? DEFAULT_GRANNY_ID;
    this._talents = talentsFor(this._grannyId);
    const save = saveManager.load();
    const id = data.gunId ?? save.selectedGunId ?? DEFAULT_GUN_ID;
    const base = GUN_DEFS.find((g) => g.id === id) ?? GUN_DEFS[0];
    if (base) this._gun = payScaledGun(gunAtLevel(base, gunLevelIn(save.gunLevels, base.id)));
  }

  /** The blaster's picture and the place's painting must be in before create(); a loading bar shows meanwhile. */
  preload(): void {
    queueGunArt(this, [this._gun.id]);
    queueGrannyPoses(this, this._grannyId);
    if (this._finale) queueFinalePictures(this);
    else {
      const save = saveManager.load();
      queueShowPictures(
        this,
        this._world.id,
        isRestored(save, this._world.id),
        isFreed(save, this._world.id),
        this._gun.id,
        this._gun.rarity,
      );
    }
    preloadWorldBackground(this, this._finale ? FINALE_BACKDROP_ID : this._world.id);
    if (this.load.list.size > 0) {
      this.cameras.main.setBackgroundColor(COLOUR.cloud);
      showLoadingBar(this);
    }
  }

  create(): void {
    const state = newShowState();
    state.firstShow = !this._finale && isFirstShowEver(saveManager.load());
    state.celebration = this._finale;
    this._state = state;
    const ease = touchEaseFor(this._world.id, LOW_POWER);
    const eased = isEased(showMemory.dryStreak(this._world.id));
    state.timeScale = timeScaleFor(state.firstShow, eased) * ease.time;
    const ramp = rampFor(this._world.id);
    state.rampFill = ramp.fill * ease.fill;
    state.fillScale = state.rampFill * blasterFillFor(saveManager.load(), this._world.id);
    const sizes = actSizes(Math.min(fullBand(this._world), ramp.bandCap));
    drawWorldBackground(this, this._finale ? FINALE_BACKDROP_ID : this._world.id);
    this._stage = this._finale ? new FinaleStage(this) : null;
    const kit = buildShowKit({
      scene: this,
      world: this._world,
      grannyId: this._grannyId,
      talents: this._talents,
      gun: this._gun,
      firstAct: sizes[0],
      playing: () => isPlaying(state),
      onPause: () => this._pauseGame(),
      act: () => state.act,
      firstShow: state.firstShow,
      celebration: this._finale,
    });
    this._kit = kit;
    this._flow = new ShowFlow({
      scene: this,
      world: this._world,
      gun: this._gun,
      talents: this._talents,
      kit,
      state,
      sizes,
      goTo: (key, worldId, data) => this._goTo(key, worldId, data),
    });
    this._flow.startClock();
    armAndCelebrate(this, this._gun.name);
    kit.leader?.opening((i) => kit.hud.pulseStar(i));
    kit.input.on('first-input', () => this._countIn.tap());
    kit.input.on('pause', () => this._pauseGame());
    kit.meter.on('full', () => this._flow.fullBand(this.time.now));
    kit.meter.on('miniHigh', () => {
      audioOrchestra.onFrenzyNear();
      kit.lights.hintMissing();
    });
    this._intro = playRoundIntro(this, kit.granny, kit.gunSprite, () => (this._intro = null));
    this._countIn = new CountIn({
      scene: this,
      worldId: this._world.id,
      bpm: resolveScore(this._world.id).bpm,
      pans: seatPans(this._world, fullBand(this._world), GAME_WIDTH),
      spinners: () => kit.wall.spinners,
      playerClicked: this._playerClicked,
      instant: state.firstShow,
      onBegin: () => undefined,
      onGo: () => this._begin(),
    });
    this._countIn.open();
    openShowMusic(this._world.id, seatPans(this._world, fullBand(this._world), GAME_WIDTH));
    bindPauseHandlers(
      this,
      () => {
        kit.input.resetPointerState();
        kit.fire.showCursor();
      },
      () => {
        kit.input.resetPointerState();
        state.live = state.wasLive;
      },
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._shutdown());
  }

  override update(time: number, delta: number): void {
    const kit = this._kit;
    const state = this._state;
    if (state.leaving || this._flow.climax.frozen || kit.juice.frozen(time)) return;
    const band = kit.wall.spinners;
    updateBand(kit, state, time, delta);
    kit.meter.update(band.map((s) => ({ state: s.playingState })));
    feedOrchestra(this._world, kit.wall, state.act);
    if (kit.cannon.tank < this._gun.tank * TANK_REFILL_BELOW) kit.cannon.refillInstantly();
    kit.fire.update(time, isPlaying(state), this._intro?.isPlaying() === true);
    kit.music.react(time, band, kit.frenzy.active);
    kit.lights.update(time, kit.frenzy.active);
    kit.collisions.update();
    kit.frenzy.updateWindow(time);
    runShow(kit, state, this._flow, time, delta);
    runExtras(kit, state, time, delta);
    runControls(kit, state, time, delta);
    const mean = meanCharge(kit.wall.charges(MAX_SPINNER_SPEED));
    kit.bloom?.update(time, delta, mean, state.actsDone);
    // A thief's take comes off the number the bank shows; otherwise it never falls.
    state.shownCoins = Math.max(0, state.shownCoins - kit.pay.consumeStolen());
    state.shownCoins = Math.max(state.shownCoins, kit.pay.displayedCoins(time));
    feedHud(kit, state, time);
  }

  /** GO: the show begins and Poki is told gameplay has begun. */
  private _begin(): void {
    const state = this._state;
    if (state.started) return;
    state.started = true;
    this._intro?.skip();
    this._intro = null;
    this._kit.gestures.begin(this.time.now);
    showMemory.markStarted();
    const save = saveManager.load();
    // The counter is this show's haul: it starts at 0, the bank is shown on the end card.
    state.shownCoins = 0;
    if (!save.hasPlayed) saveManager.save({ ...save, hasPlayed: true });
    this._kit.pay.graceFrom(this.time.now);
    this._flow.startClock();
    this._flow.beginAct();
    startPlay(state);
    showStarted(this._world.id);
    this.time.delayedCall(PREFETCH_AHEAD_MS, () =>
      prefetchAhead(this, this._world.id, this._finale),
    );
  }

  /** Leaves for another scene, once, with the saved Granny and blaster. */
  private _goTo(key: string, worldId?: string, mapData?: MapSceneData): void {
    if (this._state.leaving) return;
    this._state.leaving = true;
    const save = saveManager.load();
    const data: ShowSceneData = {
      worldId: worldId ?? this._world.id,
      grannyId: save.selectedGrannyId,
      gunId: save.selectedGunId,
      playerClicked: true,
    };
    // Holds on this frame until the next screen's pictures are in (utils/artGate.ts).
    holdForPictures(this, leaveArt(key, data.worldId, this._world.id), () =>
      this.scene.start(key, key === 'ShowScene' ? data : mapData),
    );
  }

  /** ESC or the pause button: a real scene pause. */
  private _pauseGame(): void {
    const state = this._state;
    const pausable = ['play', 'wave', 'frenzy'].includes(state.phase);
    if ((!state.started && !this._countIn.counting) || !pausable) return;
    if (state.leaving || this.scene.isPaused()) return;
    state.wasLive = state.live;
    stopPlay(state);
    audioBus.fadeOut(100);
    audioOrchestra.stop();
    waterSound.setFiring(false);
    this.scene.pause();
    this.scene.launch('PauseScene', { gameplayLive: state.wasLive, sceneKey: 'ShowScene' });
  }

  private _shutdown(): void {
    stopPlay(this._state);
    this._kit.input.destroy();
    this._kit.fire.showCursor();
    this._kit.bloom?.destroy();
    this._kit.leader?.destroy();
    this._flow.climax.destroy();
    this._kit.drylings.destroy();
    this._kit.menace.destroy();
    this._stage?.destroy();
    this._kit.rings.destroy();
    this._kit.tapHint.dismiss();
    this._kit.drylingHint.dismiss();
    this._kit.strikes.destroy();
    this._kit.hud.destroy();
    audioOrchestra.stop();
    closeShowMusic();
    waterSound.setFiring(false);
  }

  /** Dev tools: where the show is. */
  debugState(): ShowDebugState {
    return showDebugState(this._kit, this._state, this._flow.climax.beat);
  }

  /** Dev tools: the console's hands (show/showDebugHooks.ts). */
  debugHooks(): ShowDebugHooks {
    return makeShowDebugHooks(this._kit, this._state, () => this._countIn.skipToGo());
  }
}
