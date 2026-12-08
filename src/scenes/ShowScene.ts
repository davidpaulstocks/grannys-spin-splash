/**
 * The Show (docs/DRY_SPELL_PLAN.md section 2, first cut): one place, three acts, the band growing
 * from a handful of musicians to the full Grand Concert. Wherever the water lands, colour bleeds
 * back into the faded picture (ColourBloom) and the band plays; keep it playing and the place
 * stays wet, let it fall quiet and the place dries out. Every musician on stage at full speed at
 * once completes an act; completing the third starts an eight-second Splash Frenzy, the Big
 * Finish, and the place is restored. Stars are the acts completed. This scene owns the frame loop
 * and the wiring; the pieces are in `show/` (kit, flow, rules) and the shared gameplay modules.
 * It wears Poki's rules: gameplayStart on GO, gameplayStop when the show ends or pauses.
 */

import Phaser from 'phaser';

import { audioBus } from '../audio/AudioBus';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { resolveScore } from '../audio/scores';
import { waterSound } from '../audio/WaterSound';
import { GAME_WIDTH } from '../config';
import { DEFAULT_GRANNY_ID } from '../entities/granny/granny.data';
import type { GrannyTalents } from '../entities/granny/granny.types';
import { playRoundIntro, type RoundIntro } from '../entities/granny/roundIntro';
import { NO_TALENTS, talentsFor } from '../entities/granny/talents';
import { queueGunArt } from '../entities/gun/gunArtLoader';
import { DEFAULT_GUN_ID, GUN_DEFS } from '../entities/gun/gun.data';
import type { GunDef } from '../entities/gun/gun.types';
import { gunAtLevel, gunLevelIn } from '../entities/gun/gunLevels';
import { MAX_SPINNER_SPEED } from '../entities/spinner/spinner.data';
import { WORLD_DEFS } from '../entities/world/world.data';
import type { WorldDef } from '../entities/world/world.types';
import { drawWorldBackground, preloadWorldBackground } from '../entities/world/worldBackgrounds';
import { showStarted } from '../systems/funnel';
import { saveManager } from '../systems/SaveManager';
import { isFirstShowEver } from '../systems/Journey';
import type { MapSceneData, ShowSceneData } from '../types/sceneData';
import { CountIn } from './game/CountIn';
import { LEVEL_UP_ACCENT } from './game/levelUpAccent';
import { bindPauseHandlers } from './game/pauseHandlers';
import { buildShowKit, type ShowKit } from './show/showKit';
import { showMemory } from './show/showMemory';
import {
  ACT_COUNT,
  actSizes,
  drainScaleFor,
  floorFor,
  fullBand,
  meanCharge,
  stepWetness,
} from './show/showRules';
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

/** The water is endless in a show (wetness is the bar): the tank is topped up when it falls under this share. */
const TANK_REFILL_BELOW = 0.25;
/** The score's arc (how big the room sounds) at the start of each act: the last act reaches the finale's strings. */
const ARC_BY_ACT = [0.1, 0.43, 0.78] as const;

export class ShowScene extends Phaser.Scene {
  private _world!: WorldDef;
  private _grannyId = DEFAULT_GRANNY_ID;
  private _talents: GrannyTalents = NO_TALENTS;
  private _gun!: GunDef;
  private _playerClicked = false;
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
    this._world = WORLD_DEFS.find((w) => w.id === data.worldId) ?? WORLD_DEFS[0] ?? this._world;
    this._grannyId = data.grannyId ?? DEFAULT_GRANNY_ID;
    this._talents = talentsFor(this._grannyId);
    const save = saveManager.load();
    const id = data.gunId ?? save.selectedGunId ?? DEFAULT_GUN_ID;
    const base = GUN_DEFS.find((g) => g.id === id) ?? GUN_DEFS[0];
    if (base) this._gun = gunAtLevel(base, gunLevelIn(save.gunLevels, base.id));
  }

  /** The blaster's picture and the place's painting (the dry layer is made from it) must be in before create(). */
  preload(): void {
    queueGunArt(this, [this._gun.id]);
    preloadWorldBackground(this, this._world.id);
  }

  create(): void {
    const state = newShowState();
    state.firstShow = isFirstShowEver(saveManager.load());
    this._state = state;
    const sizes = actSizes(fullBand(this._world));
    drawWorldBackground(this, this._world.id);
    const kit = buildShowKit({
      scene: this,
      world: this._world,
      grannyId: this._grannyId,
      talents: this._talents,
      gun: this._gun,
      firstAct: sizes[0],
      playing: () => isPlaying(state),
      onPause: () => this._pauseGame(),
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

    kit.input.on('first-input', () => this._countIn.tap());
    kit.input.on('pause', () => this._pauseGame());
    kit.meter.on('full', () => this._flow.actFull());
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
    if (state.leaving) return;
    const band = kit.wall.spinners;
    for (const spinner of band) {
      const result = spinner.update(time, delta);
      if (!result) continue;
      kit.pay.onSpinnerStateChange(result.previous, result.state, time);
      if (result.leveledUp) {
        audioOrchestra.accent(LEVEL_UP_ACCENT[result.state]);
        kit.flair.sparkBurst(spinner, result.state);
      }
    }
    kit.meter.update(band.map((s) => ({ state: s.playingState })));
    // The orchestra seats the full band from the start; a musician not yet on stage has no charge.
    const charges = new Array<number>(fullBand(this._world)).fill(0);
    kit.wall.charges(MAX_SPINNER_SPEED).forEach((c, i) => (charges[i] = c));
    audioOrchestra.updateMix(charges.map((charge) => ({ charge })));
    audioOrchestra.setRoundProgress(ARC_BY_ACT[Math.min(state.act, ACT_COUNT - 1)] ?? 0);
    if (kit.cannon.tank < this._gun.tank * TANK_REFILL_BELOW) kit.cannon.refillInstantly();
    kit.fire.update(time, isPlaying(state), this._intro?.isPlaying() === true);
    kit.music.react(time, band, kit.frenzy.active);
    kit.lights.update(time, kit.frenzy.active);
    kit.collisions.update();
    kit.frenzy.updateWindow(time);
    this._run(time, delta);
    kit.bloom?.update(time, delta, state.wetness, state.actsDone);
    state.shownCoins = Math.max(state.shownCoins, state.bank + kit.pay.displayedCoins(time));
    kit.hud.update(time, state.wetness, state.shownCoins);
  }

  /** What the show does each frame in its current phase: pays the band, and lets the wetness rise or fall. */
  private _run(time: number, delta: number): void {
    const { _kit: kit, _state: state } = this;
    if (state.phase === 'dried') {
      this._flow.windDown(delta);
      return;
    }
    if (!state.started) return;
    if (isPlaying(state)) kit.pay.update(time, delta);
    if (state.phase === 'frenzy' && !kit.frenzy.active) this._flow.finish();
    if (state.phase !== 'play') return;
    state.actMs += delta;
    state.wetness = stepWetness({
      wetness: state.wetness,
      mean: meanCharge(kit.wall.charges(MAX_SPINNER_SPEED)),
      actSeconds: state.actMs / 1000,
      dtSeconds: delta / 1000,
      drainScale: state.drainScale,
      floor: floorFor(state.firstShow, state.act),
    });
    if (state.wetness <= 0) this._flow.dryOut();
  }

  /** GO: the show begins and Poki is told gameplay has begun. */
  private _begin(): void {
    const state = this._state;
    if (state.started) return;
    state.started = true;
    this._intro?.skip();
    this._intro = null;
    state.drainScale = drainScaleFor(showMemory.dryStreak(this._world.id));
    showMemory.markStarted();
    const save = saveManager.load();
    state.bank = save.vault;
    state.shownCoins = state.bank;
    if (!save.hasPlayed) saveManager.save({ ...save, hasPlayed: true });
    this._kit.pay.graceFrom(this.time.now);
    startPlay(state);
    showStarted(this._world.id);
  }

  /** Leaves for another scene, once. Play goes to the next place (or the same one) with the saved Granny and blaster. */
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
    this.scene.start(key, key === 'ShowScene' ? data : mapData);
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
    this._kit.hud.destroy();
    audioOrchestra.stop();
    waterSound.setFiring(false);
  }

  /** Dev tools (src/dev/showDebug.ts): where the show is, for the console. */
  debugState(): ShowDebugState {
    const { _kit: kit, _state: state } = this;
    return {
      phase: state.phase,
      act: state.act,
      actsDone: state.actsDone,
      wetness: state.wetness,
      mean: meanCharge(kit.wall.charges(MAX_SPINNER_SPEED)),
      onStage: kit.wall.spinners.length,
      coins: kit.pay.coins,
      started: state.started,
      bloom: kit.bloom !== null,
    };
  }

  /** Starts the show at once with no count-in: for the dev tools, like GameScene's. */
  _onFirstInput(): void {
    this._countIn.skipToGo();
  }

  /** Dev tools: every musician on stage to full speed, as a player filling the band would. */
  _fillBand(): void {
    for (const spinner of this._kit.wall.spinners) spinner.maxOut();
  }
}
