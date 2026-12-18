/**
 * The gig scene's state: every field of a round, how it is set up from its launch data and the
 * abstract steps the other layers fill in. GameScene is this class built up in three more layers
 * (GameSceneBuild, GameSceneRun, GameScene), split to keep each file small; the balance bot reads
 * the fields by name, so their names are unchanged.
 */

import Phaser from 'phaser';
import { queueGrannyPoses } from '../entities/granny/grannyArtLoader';

import { GUN_DEFS, DEFAULT_GUN_ID } from '../entities/gun/gun.data';
import { queueGunArt } from '../entities/gun/gunArtLoader';
import { gunAtLevel, gunLevelIn } from '../entities/gun/gunLevels';
import { PowerUpSpawner } from '../entities/powerup/PowerUpSpawner';
import { DEFAULT_WORLD_ID, WORLD_DEFS } from '../entities/world/world.data';
import type { WorldDef } from '../entities/world/world.types';
import { gigFor, type GigDef } from '../entities/world/gigs.data';
import { currentGig } from '../systems/Progress';
import { DEFAULT_GRANNY_ID } from '../entities/granny/granny.data';
import { Granny } from '../entities/granny/Granny';
import type { GrannyTalents } from '../entities/granny/granny.types';
import { type RoundIntro } from '../entities/granny/roundIntro';
import { NO_TALENTS, talentsFor } from '../entities/granny/talents';
import { Gun } from '../entities/gun/Gun';
import { Spinner } from '../entities/spinner/Spinner';
import { GoldenSpinnerSpawner } from '../entities/spinner/GoldenSpinnerSpawner';
import { WaterCannon } from '../entities/waterParticle/WaterCannon';
import { FrenzyMeter } from '../systems/FrenzyMeter';
import { InputManager } from '../systems/InputManager';
import { saveManager } from '../systems/SaveManager';
import { WaterJet } from '../entities/waterParticle/WaterJet';
import type { GunDef } from '../entities/gun/gun.types';
import type { GameSceneData } from '../types/sceneData';
import { createPauseButton } from '../ui/PauseButton';
import { CountIn } from './game/CountIn';
import { CountdownUrgency } from './game/CountdownUrgency';
import { FireControl } from './game/FireControl';
import { BlasterTaste } from './game/BlasterTaste';
import { BlasterPrize } from './game/BlasterPrize';
import { type GigNews } from './game/NewsCard';
import { TapBlast } from './game/TapBlast';
import { FirstRunGuide } from './game/FirstRunGuide';
import { FrenzyController } from './game/FrenzyController';
import { LevelUpFlair } from './game/LevelUpFlair';
import { GoalCard } from './game/GoalCard';
import { type LightShow } from './game/LightShow';
import { MusicReactions } from './game/MusicReactions';
import { PowerUpEffects } from './game/PowerUpEffects';
import { RewardLoop } from './game/RewardLoop';
import { VisitorDirector } from './game/VisitorDirector';
import { WaterCollisions } from './game/WaterCollisions';
import type { HUDScene } from './HUDScene';

export abstract class GameSceneState extends Phaser.Scene {
  protected _spinners: Spinner[] = [];

  protected _granny!: Granny;

  protected _gunSprite!: Gun;

  protected _input!: InputManager;

  protected _waterPool!: Phaser.GameObjects.Group;

  protected _frenzyMeter = new FrenzyMeter();

  protected _world!: WorldDef;

  protected _grannyId!: string;

  /** What the chosen granny's talent changes (see entities/granny/talents.ts). */
  protected _talents: GrannyTalents = NO_TALENTS;

  protected _gun!: GunDef;

  protected _hud!: HUDScene;

  protected _cannon!: WaterCannon;

  /** The round-opening turn (see roundIntro.ts) — null once it has finished or been skipped. */
  protected _intro: RoundIntro | null = null;

  protected _timeRemainingMs = 0;

  protected _gig!: GigDef;

  protected _jet!: WaterJet;

  protected _started = false;

  protected _tapBlast: TapBlast | null = null;

  protected _taste: BlasterTaste | null = null;

  protected _prize: BlasterPrize | null = null;

  /** The next world still locked as the gig began: its id, the stars it needed, and this gig's best before. */
  protected _worldGoal: { id: string; needed: number; bestBefore: number } | null = null;

  protected _walkedOn = false;

  protected _news: GigNews | undefined;

  /** Whether a real click led here (see GameSceneData.playerClicked). */
  protected _playerClicked = false;

  protected _roundOver = false;

  protected readonly _urgency = new CountdownUrgency(this);

  // Frenzy's start/window/flourish (see game/FrenzyController.ts); starting it is the jackpot.
  protected readonly _frenzy = new FrenzyController(
    this,
    () => this._spinners,
    () => this._reward.jackpotStarted(),
    () => this._talents,
  );

  // Built per round in create(), once the world, gig and wall exist.
  /** Coins, stars, the groove and the coin fountain (see game/RewardLoop.ts); src/dev/botSim.ts reads it by name. */
  protected _reward!: RewardLoop;

  protected _music!: MusicReactions;

  protected _lights!: Pick<LightShow, 'update' | 'hintMissing' | 'fullPop' | 'rest'>;

  protected _goalCard!: GoalCard;

  protected _guide!: FirstRunGuide;

  protected _flair!: LevelUpFlair;

  protected _collisions!: WaterCollisions;

  protected _fire!: FireControl;

  /** How the gig opens: the band's count-in, or TAP TO START first (see game/CountIn.ts). */
  protected _countIn!: CountIn;

  protected _visitors!: VisitorDirector;

  // Bonus Golden Spinner — spawns outside the fixed grid, own lifetime, not part of `_spinners`/FrenzyMeter.
  protected _golden!: GoldenSpinnerSpawner;

  // Power-ups (CLAUDE.md §1) — see PowerUpSpawner.ts for spawn/lifetime/collision and
  // game/PowerUpEffects.ts for the active-effect windows GameScene has to consult.
  protected _powerupSpawner!: PowerUpSpawner;

  protected _powerups!: PowerUpEffects;

  /** Peak simultaneous FULL spinners this round — the end screen's "how close were you". */
  protected _peakFullSpinners = 0;

  constructor() {
    super('GameScene');
  }

  /**
   * Runs before create() — resolves the selected loadout early. No
   * preload() needed any more: BootScene preloads every launch granny/gun/
   * world asset up front, so every texture this scene uses is already in
   * the cache by the time a round starts.
   */
  init(data: Partial<GameSceneData>): void {
    this._playerClicked = data.playerClicked === true;
    this._walkedOn = data.walkedOn === true;
    this._news = data.news;
    const worldId = data.worldId ?? DEFAULT_WORLD_ID;
    this._world = WORLD_DEFS.find((w) => w.id === worldId) ?? WORLD_DEFS[0];
    this._grannyId = data.grannyId ?? DEFAULT_GRANNY_ID;
    this._talents = talentsFor(this._grannyId);
    const gunId = data.gunId ?? DEFAULT_GUN_ID;
    const level = data.gunLevel ?? gunLevelIn(saveManager.load().gunLevels, gunId);
    this._gun = gunAtLevel(GUN_DEFS.find((g) => g.id === gunId) ?? GUN_DEFS[0], level);
    this._gig = gigFor(this._world, data.gig ?? currentGig(saveManager.load(), this._world.id));
  }

  /** The gun's picture is normally in already (start-up loads every gun owned); a test link or the balance bot may ask for one that is not. */
  preload(): void {
    queueGunArt(this, [this._gun.id]);
    queueGrannyPoses(this, this._grannyId);
  }

  /** The fixed grid roster plus a live Golden Spinner, if one is currently spawned — for aim/fire/collision only. */
  protected _activeSpinners(): readonly Spinner[] {
    const golden = this._golden.live;
    return golden ? [...this._spinners, golden] : this._spinners;
  }

  /** Creates the GameScene-owned visual overlays that aren't part of HUDScene: the aim crosshair and the pause button. */
  protected _createOverlays(): void {
    this._tapBlast = new TapBlast({
      scene: this,
      input: this._input,
      spinners: () => this._activeSpinners(),
      seatOf: (spinner) => this._spinners.indexOf(spinner),
      gun: () => this._gun,
      live: () => this._started && !this._roundOver,
      onHit: (spinner) => {
        if (this._frenzy.active) this._reward.frenzyTap(spinner);
      },
    });
    this._fire = new FireControl({
      scene: this,
      input: this._input,
      granny: this._granny,
      gunSprite: this._gunSprite,
      cannon: this._cannon,
      jet: this._jet,
      gun: this._gun,
      powerups: this._powerups,
      activeSpinners: () => this._activeSpinners(),
      bonusSpinner: () => this._golden.live,
      pickupPoints: () => this._powerupSpawner.points,
      visitorPoints: () => this._visitors.aimPoints,
    });
    // Touch has no ESC key; the two-finger gesture stays, this makes it discoverable.
    createPauseButton(this, this._input, () => this._pauseGame());
  }

  /** Resets every field a fresh round needs — covers first boot and a ResultsScene "Play Again" restart alike. */
  protected _resetRoundState(): void {
    this._spinners = [];

    this._started = false;
    this._roundOver = false;
    this._frenzy.reset();
    this._frenzyMeter.reset();
    this._urgency.reset();
    this._peakFullSpinners = 0;
  }

  protected abstract _beginGig(): void;
  protected abstract _pauseGame(): void;
  protected abstract _onFullBand(): void;
  protected abstract _endRound(): void;
  protected abstract _refreshHud(): void;
}
