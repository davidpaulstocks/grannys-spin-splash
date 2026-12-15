/**
 * Core gameplay loop — orchestrates spinners, Granny, water, the reward
 * loop, and Frenzy for a single gig (CLAUDE.md §7.2, story 1.5). HUDScene
 * runs alongside it as a parallel overlay (CLAUDE.md §7.2) — GameScene
 * feeds it fresh state once per frame; ResultsScene takes over once the
 * round ends.
 */

import Phaser from 'phaser';
import { queueGrannyPoses } from '../entities/granny/grannyArtLoader';

import {
  GAME_HEIGHT,
  GAME_WIDTH,
  GRANNY_Y_FROM_BOTTOM,
  FULL_BAND_FINALE_MS,
  FULL_BAND_WINS,
  LOW_POWER,
  WATER_PARTICLE_MAX_POOL,
} from '../config';
import { GUN_DEFS, DEFAULT_GUN_ID } from '../entities/gun/gun.data';
import { queueGunArt } from '../entities/gun/gunArtLoader';
import { gunAtLevel, gunLevelIn } from '../entities/gun/gunLevels';
import { PowerUpSpawner } from '../entities/powerup/PowerUpSpawner';
import { MAX_SPINNER_SPEED } from '../entities/spinner/spinner.data';
import { DEFAULT_WORLD_ID, WORLD_DEFS } from '../entities/world/world.data';
import type { WorldDef } from '../entities/world/world.types';
import { gigFor, type GigDef } from '../entities/world/gigs.data';
import { buildWall, wallAreaFor } from '../entities/world/wallBuilder';
import { currentGig, totalStars, venueStars } from '../systems/Progress';
import { drawWorldBackground } from '../entities/world/worldBackgrounds';
import { DEFAULT_GRANNY_ID } from '../entities/granny/granny.data';
import { Granny } from '../entities/granny/Granny';
import type { GrannyTalents } from '../entities/granny/granny.types';
import { playRoundIntro, type RoundIntro } from '../entities/granny/roundIntro';
import { NO_TALENTS, talentsFor } from '../entities/granny/talents';
import { Gun } from '../entities/gun/Gun';
import { Spinner } from '../entities/spinner/Spinner';
import { GoldenSpinnerSpawner, type GoldenClaim } from '../entities/spinner/GoldenSpinnerSpawner';
import { WaterParticle } from '../entities/waterParticle/WaterParticle';
import { WaterCannon } from '../entities/waterParticle/WaterCannon';
import * as poki from '../poki';
import { FrenzyMeter } from '../systems/FrenzyMeter';
import { InputManager } from '../systems/InputManager';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { nextReward } from '../systems/Rewards';
import { saveManager } from '../systems/SaveManager';
import { UnlockManager } from '../systems/UnlockManager';
import { adManager } from '../systems/AdManager';
import { fullBandWon, gigEnded, gigStarted } from '../systems/funnel';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { audioBus } from '../audio/AudioBus';
import { resolveScore } from '../audio/scores';
import { waterSound } from '../audio/WaterSound';
import { WaterJet } from '../entities/waterParticle/WaterJet';
import type { GunDef } from '../entities/gun/gun.types';
import type { GameSceneData, GigResultData } from '../types/sceneData';
import { SpinnerState } from '../entities/spinner/spinner.types';
import { spawnFloatingText } from '../ui/FloatingText';
import { createPauseButton } from '../ui/PauseButton';
import { COLOUR_HEX } from '../utils/colour';
import { bankGig } from './game/bankGig';
import { buildHudData } from './game/hudSnapshot';
import { BigFinish } from './game/BigFinish';
import { stageFor } from './game/BigMessageStage';
import { CountIn } from './game/CountIn';
import { CountdownUrgency } from './game/CountdownUrgency';
import { bindPauseHandlers } from './game/pauseHandlers';
import { FireControl } from './game/FireControl';
import { blasterBadgePoint } from '../ui/BarPrizes';
import { BlasterTaste } from './game/BlasterTaste';
import { BlasterPrize, celebrateBlaster } from './game/BlasterPrize';
import { NEWS_BEAT_MS, ROW_UNDER_STRIP, showNews, type GigNews } from './game/NewsCard';
import { tourBeatMs, tourSpan } from './game/prizeRules';
import { showTourBeat } from './game/TourBeat';
import { TapBlast } from './game/TapBlast';
import { walkThroughStop } from './game/walkThrough';
import { handOverNow } from './results/blasterHandover';
import { FirstRunGuide } from './game/FirstRunGuide';
import { FrenzyController } from './game/FrenzyController';
import { LevelUpFlair } from './game/LevelUpFlair';
import { LEVEL_UP_ACCENT } from './game/levelUpAccent';
import { GoalCard } from './game/GoalCard';
import { lightShowFor, NO_LIGHT_SHOW, type LightShow } from './game/LightShow';
import { MusicReactions } from './game/MusicReactions';
import { PowerUpEffects } from './game/PowerUpEffects';
import { RewardLoop } from './game/RewardLoop';
import { VisitorDirector } from './game/VisitorDirector';
import { WaterCollisions } from './game/WaterCollisions';
import type { HUDScene } from './HUDScene';
import { fromBottom } from '../utils/view';

export class GameScene extends Phaser.Scene {
  private _spinners: Spinner[] = [];
  private _granny!: Granny;
  private _gunSprite!: Gun;
  private _input!: InputManager;
  private _waterPool!: Phaser.GameObjects.Group;
  private _frenzyMeter = new FrenzyMeter();
  private _world!: WorldDef;
  private _grannyId!: string;
  /** What the chosen granny's talent changes (see entities/granny/talents.ts). */
  private _talents: GrannyTalents = NO_TALENTS;
  private _gun!: GunDef;
  private _hud!: HUDScene;

  private _cannon!: WaterCannon;
  /** The round-opening turn (see roundIntro.ts) — null once it has finished or been skipped. */
  private _intro: RoundIntro | null = null;
  private _timeRemainingMs = 0;
  private _gig!: GigDef;
  private _jet!: WaterJet;
  private _started = false;
  private _tapBlast: TapBlast | null = null;
  private _taste: BlasterTaste | null = null;
  private _prize: BlasterPrize | null = null;
  /** The next world still locked as the gig began: its id, the stars it needed, and this gig's best before. */
  private _worldGoal: { id: string; needed: number; bestBefore: number } | null = null;
  private _walkedOn = false;
  private _news: GigNews | undefined;
  /** Whether a real click led here (see GameSceneData.playerClicked). */
  private _playerClicked = false;
  private _roundOver = false;
  private readonly _urgency = new CountdownUrgency(this);
  // Frenzy's start/window/flourish (see game/FrenzyController.ts); starting it is the jackpot.
  private readonly _frenzy = new FrenzyController(
    this,
    () => this._spinners,
    () => this._reward.jackpotStarted(),
    () => this._talents,
  );
  // Built per round in create(), once the world, gig and wall exist.
  /** Coins, stars, the groove and the coin fountain (see game/RewardLoop.ts); src/dev/botSim.ts reads it by name. */
  private _reward!: RewardLoop;
  private _music!: MusicReactions;
  private _lights!: Pick<LightShow, 'update' | 'hintMissing' | 'fullPop' | 'rest'>;
  private _goalCard!: GoalCard;
  private _guide!: FirstRunGuide;
  private _flair!: LevelUpFlair;
  private _collisions!: WaterCollisions;
  private _fire!: FireControl;
  /** How the gig opens: the band's count-in, or TAP TO START first (see game/CountIn.ts). */
  private _countIn!: CountIn;
  private _visitors!: VisitorDirector;

  // Bonus Golden Spinner — spawns outside the fixed grid, own lifetime, not part of `_spinners`/FrenzyMeter.
  private _golden!: GoldenSpinnerSpawner;

  // Power-ups (CLAUDE.md §1) — see PowerUpSpawner.ts for spawn/lifetime/collision and
  // game/PowerUpEffects.ts for the active-effect windows GameScene has to consult.
  private _powerupSpawner!: PowerUpSpawner;
  private _powerups!: PowerUpEffects;
  /** Peak simultaneous FULL spinners this round — the end screen's "how close were you". */
  private _peakFullSpinners = 0;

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

  create(): void {
    this._timeRemainingMs = this._gig.seconds * 1000;
    this._resetRoundState(); // in case this is a "Play Again" restart of the same scene instance chain

    drawWorldBackground(this, this._world.id);
    this._spinners = buildWall(this, this._world, this._gig, this._talents);
    this._golden = new GoldenSpinnerSpawner(
      this,
      this._world.goldenFrequent === true,
      wallAreaFor(this._world),
      this._spinners,
    );
    this._powerupSpawner = new PowerUpSpawner(this);
    this._powerups = new PowerUpEffects(this, this._world, this._powerupSpawner, () =>
      this._cannon.refillInstantly(),
    );
    this._granny = new Granny(
      this,
      GAME_WIDTH / 2,
      fromBottom(GAME_HEIGHT - GRANNY_Y_FROM_BOTTOM),
      this._grannyId,
    );
    this._gunSprite = new Gun(this, this._gun.id, this._gun.handScale);
    this._input = new InputManager(this);
    this._waterPool = this.add.group({
      classType: WaterParticle,
      maxSize: WATER_PARTICLE_MAX_POOL,
      runChildUpdate: true,
    });
    this._cannon = new WaterCannon(this, this._gun, this._waterPool);
    this._jet = new WaterJet(this, this._waterPool);
    this._jet.drawBehind(this._gunSprite);
    this._music = new MusicReactions(this, this._world, this._gig);
    this._lights = LOW_POWER
      ? NO_LIGHT_SHOW
      : lightShowFor(this, this._world.id, () => this._spinners, this._granny);
    this._guide = new FirstRunGuide(this, this._world);
    this._flair = new LevelUpFlair(this, this._world);
    this._reward = new RewardLoop({
      scene: this,
      gun: this._gun,
      gig: this._gig,
      spinners: () => this._spinners,
      frenzyActive: () => this._frenzy.active,
      doubleStarsActive: (time) => this._powerups.doubleStarsActive(time),
    });

    this._visitors = new VisitorDirector({
      scene: this,
      world: this._world,
      gig: this._gig,
      gun: this._gun,
      spinners: () => this._spinners,
      reward: this._reward,
      frenzyActive: () => this._frenzy.active,
      talents: this._talents,
    });
    this._collisions = new WaterCollisions({
      scene: this,
      pool: this._waterPool,
      visitors: this._visitors,
      spinners: this._spinners,
      activeSpinners: () => this._activeSpinners(),
      gun: this._gun,
      frenzy: this._frenzy,
      powerups: this._powerups,
      talents: { ...this._talents, fillPower: this._talents.fillPower * this._gig.fill },
    });

    this._createOverlays();
    this._taste = this._createTaste();
    this._createPrizes();

    this.scene.launch('HUDScene');
    this._hud = this.scene.get('HUDScene') as HUDScene;

    this._input.on('first-input', () => this._countIn.tap());
    this._input.on('pause', () => this._pauseGame());
    this._input.on('blast', () => this._tapBlast?.blast());
    this._frenzyMeter.on('full', () => this._onFullBand());
    // At 80% of the band at full the orchestra leans in toward the Frenzy drop.
    this._frenzyMeter.on('miniHigh', () => audioOrchestra.onFrenzyNear());
    this._frenzyMeter.on('miniHigh', () => this._lights.hintMissing());

    // A brief turn-to-face-the-wall before play, skipped at GO. The round
    // clock doesn't start until GO, so this costs the player no time.
    this._intro = playRoundIntro(this, this._granny, this._gunSprite, () => {
      this._intro = null;
    });

    this._goalCard = new GoalCard(this);
    this._countIn = new CountIn({
      scene: this,
      worldId: this._world.id,
      bpm: resolveScore(this._world.id).bpm,
      pans: this._spinners.map((s) => (s.x / GAME_WIDTH) * 2 - 1),
      spinners: () => this._spinners,
      playerClicked: this._playerClicked,
      instant: !saveManager.load().hasPlayed || this._walkedOn,
      walkOnBeatMs: this._openingBeatMs(),
      onBegin: () => {
        this._guide.maybeShowGhostFinger(this._spinners);
      },
      onGo: () => this._beginGig(),
    });
    this._showNews();
    this._countIn.open();

    // A paused scene never sees fingers lift, so held pointer state is dropped both ways
    // (see InputManager.resetPointerState).
    bindPauseHandlers(
      this,
      () => {
        this._input.resetPointerState();
        this._fire.showCursor();
      },
      () => this._input.resetPointerState(),
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this._input.destroy();
      this._fire.showCursor();
      this._golden.destroy();
      // Covers every way this scene can end — round over, quit from pause,
      // or a direct scene.stop() — so the music can never outlive the run.
      audioOrchestra.stop();
      waterSound.setFiring(false);
    });
  }

  override update(time: number, delta: number): void {
    // No manual pause guard needed here — Phaser skips update() entirely
    // for a paused scene (this.scene.pause(), called from _pauseGame()).
    if (this._roundOver) return;

    // Frozen mid-turn: she must not fire while still facing the camera.
    const introPlaying = this._intro?.isPlaying() === true;

    for (const spinner of this._spinners) {
      const result = spinner.update(time, delta);
      if (!result) continue;
      this._reward.onSpinnerStateChange(spinner, result.previous, result.state, time);
      if (result.leveledUp) this._onSpinnerLeveledUp(spinner, result.state);
    }
    // Read spinner states into the Frenzy meter right after they're fresh —
    // NOT from inside the HUD refresh. See FrenzyMeter.ts's header comment:
    // that used to race with the window-release below. Golden Spinner is
    // deliberately excluded (own array, see class field comment) — a
    // temporary bonus spawn shouldn't distort Frenzy's "% of wall at FULL".
    this._frenzyMeter.update(this._spinners.map((s) => ({ state: s.playingState })));
    this._peakFullSpinners = Math.max(
      this._peakFullSpinners,
      this._spinners.filter((s) => s.playingState === SpinnerState.FULL).length,
    );
    // Each spinner's own charge drives its assigned instrument, continuously
    // (CLAUDE.md §9.1.1) — same list, same frame, same exclusion of the
    // Golden Spinner as the Frenzy meter above.
    audioOrchestra.updateMix(
      this._spinners.map((s) => ({ charge: s.playingSpeed / MAX_SPINNER_SPEED })),
    );
    // Second, independent audio axis: how far through the round we are, which
    // drives the crescendo (AudioOrchestra.setRoundProgress). Charge decides
    // which instruments play; this decides how big the room sounds.
    const roundMs = this._gig.seconds * 1000;
    audioOrchestra.setRoundProgress(roundMs > 0 ? 1 - this._timeRemainingMs / roundMs : 0);
    const claim = this._golden.update(time, delta);
    if (claim) this._onGoldenClaimed(claim);

    this._visitors.update(time, delta, this._started, this._timeRemainingMs);
    this._powerups.update(
      time,
      delta,
      this._spinners,
      this._waterPool.getChildren() as WaterParticle[],
      this._frenzy.active,
    );

    this._fire.update(time, this._started, introPlaying);
    this._music.react(time, this._spinners, this._frenzy.active);
    this._lights.update(time, this._frenzy.active);
    this._collisions.update();
    this._frenzy.updateWindow(time);

    if (this._started) {
      this._taste?.update(time, roundMs - this._timeRemainingMs, this._timeRemainingMs);
      this._prize?.update(this._reward.displayedCoins(time));
      this._reward.update(time, delta);
      this._timeRemainingMs = Math.max(0, this._timeRemainingMs - delta);
      this._urgency.update(this._timeRemainingMs);
      if (this._timeRemainingMs <= 0) {
        this._endRound();
        return;
      }
    }

    this._refreshHud();
  }

  /**
   * A taste of the next blaster up the ladder, mid-gig (`BlasterTaste`). Not in the opening gig,
   * which is short and teaching the game.
   */
  private _createTaste(): BlasterTaste | null {
    const opening = this._world.id === WORLD_DEFS[0]?.id && this._gig.index === 0;
    const nextId = nextReward(saveManager.load())?.id;
    const next = GUN_DEFS.find((g) => g.id === nextId) ?? null;
    if (opening || !next) return null;
    return new BlasterTaste({
      scene: this,
      next,
      held: this._gun,
      gigMs: this._gig.seconds * 1000,
      area: wallAreaFor(this._world),
      hand: () => this._fire.hand,
      granny: () => this._granny,
      plate: blasterBadgePoint,
      hold: (gun) => this._holdBlaster(gun),
    });
  }

  /** The prizes in sight on the score bar: the next blaster (won mid-gig) and the next world. */
  private _createPrizes(): void {
    const save = saveManager.load();
    this._prize = new BlasterPrize({
      scene: this,
      save,
      granny: () => this._granny,
      hold: (gun) => {
        this._taste?.stop();
        this._holdBlaster(gun);
      },
    });
    const held = totalStars(save);
    const next = [...WORLD_DEFS]
      .sort((a, b) => a.starsToOpen - b.starsToOpen)
      .find((w) => w.starsToOpen > held);
    this._worldGoal = next
      ? {
          id: next.id,
          needed: next.starsToOpen - held,
          bestBefore: venueStars(save, this._world.id)[this._gig.index] ?? 0,
        }
      : null;
  }

  /** Puts a blaster in Granny's hands mid-gig: its picture, its shots. The pay clock keeps the one she owns. */
  private _holdBlaster(gun: GunDef): void {
    this._gunSprite.destroy();
    this._gunSprite = new Gun(this, gun.id, gun.handScale);
    this._cannon = new WaterCannon(this, gun, this._waterPool);
    this._jet.drawBehind(this._gunSprite);
    this._fire.swapGun({ gunSprite: this._gunSprite, cannon: this._cannon, gun });
    this._collisions.setGun(gun);
  }

  /**
   * The whole band is at full speed: SPLASH FRENZY, and (`FULL_BAND_WINS`) after a short finale
   * the gig is won there and then, the rest of the clock paid out as coins.
   */
  private _onFullBand(): void {
    this._frenzy.start();
    if (!FULL_BAND_WINS) return;
    this.time.delayedCall(FULL_BAND_FINALE_MS * this._talents.frenzyLength, () => {
      if (this._roundOver || !this._started) return;
      fullBandWon(this._world.id, this._gig.index);
      this._reward.fullBandWin(this._timeRemainingMs);
      this._timeRemainingMs = 0;
    });
  }

  /** Creates the GameScene-owned visual overlays that aren't part of HUDScene: the aim crosshair and the pause button. */
  private _createOverlays(): void {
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
  private _resetRoundState(): void {
    this._spinners = [];

    this._started = false;
    this._roundOver = false;
    this._frenzy.reset();
    this._frenzyMeter.reset();
    this._urgency.reset();
    this._peakFullSpinners = 0;
  }

  /** The fixed grid roster plus a live Golden Spinner, if one is currently spawned — for aim/fire/collision only. */
  private _activeSpinners(): readonly Spinner[] {
    const golden = this._golden.live;
    return golden ? [...this._spinners, golden] : this._spinners;
  }

  /** A spinner climbed a tier: the orchestra answers, with sparks. Coins come from the pay clock, not from this. */
  private _onSpinnerLeveledUp(spinner: Spinner, newState: SpinnerState): void {
    audioOrchestra.accent(LEVEL_UP_ACCENT[newState]);
    this._flair.sparkBurst(spinner, newState);
    this._flair.maybeEasterEgg(spinner);
    if (newState === SpinnerState.FULL) {
      this._lights.fullPop(spinner);
      this._flair.maybeEncourage();
    }
  }

  /** Pays out a Golden Spinner the player just took to FULL (CLAUDE.md §1's timed bonus spawn). */
  private _onGoldenClaimed(claim: GoldenClaim): void {
    this._reward.addCoins(claim.stars);
    spawnFloatingText(
      this,
      claim.x,
      claim.y - claim.radius - 12,
      `GOLDEN! +${claim.stars}`,
      COLOUR_HEX.sunnyGold,
    );
    audioOrchestra.accent('golden');
  }

  /** GO: the clock, pay tick, visitors and groove start, and Poki is told gameplay has begun (after a real click). */
  private _beginGig(): void {
    if (this._started) return;
    this._started = true;
    this._intro?.skip();
    this._intro = null;
    this._guide.onGo();
    this._goalCard.dismiss();
    this._reward.start(this.time.now);
    const save = saveManager.load();
    if (!save.hasPlayed) saveManager.save({ ...save, hasPlayed: true });
    poki.gameplayStart();
    gigStarted(this._world.id, this._gig.index);
    // A blaster handed over on the way in is celebrated as the gig starts, over play.
    const arrived = GUN_DEFS.find((g) => g.id === this._news?.blaster);
    if (arrived) {
      celebrateBlaster(
        this,
        arrived,
        () => this._granny,
        () => audioOrchestra.accent('powerup'),
      );
    }
  }

  /** Starts the gig at once with no count-in. Used by the dev balance bot (src/dev/botSim.ts); play goes through CountIn. */
  _onFirstInput(): void {
    this._countIn.skipToGo();
  }

  /**
   * ESC → real Phaser scene pause (not a manual flag): `this.scene.pause()`
   * stops `update()` from running at all, so GameScene needs no internal
   * paused-state branching anywhere else. PauseScene (story 6.6) owns
   * resuming — its Resume button calls `this.scene.resume('GameScene')`.
   */
  private _pauseGame(): void {
    if ((!this._started && !this._countIn.counting) || this._roundOver || this.scene.isPaused()) {
      return;
    }
    if (this._started) poki.gameplayStop();
    audioBus.fadeOut(100);
    audioOrchestra.stop();
    waterSound.setFiring(false);
    this.scene.pause();
    this.scene.launch('PauseScene', { gameplayLive: this._started });
  }

  /**
   * Time is up: input and water stop and the Big Finish plays on the wall
   * (game/BigFinish.ts). It closes the music with the chord, banks the gig
   * with the bow coins in it and starts the results screen.
   */
  private _endRound(): void {
    this._roundOver = true;
    this._lights.rest();
    // Everything from the gig leaves the stage at once; only the finish and its verdict may speak.
    stageFor(this).closeForFinish();
    this._frenzy.cutShort();
    this._taste?.giveBack();
    this._quietWater();
    poki.gameplayStop();
    adManager.recordRunCompleted();
    new BigFinish({
      scene: this,
      spinners: () => this._spinners,
      reward: this._reward,
      coinBoost: this._gun.coinBoost,
      bonusScale: this._talents.bigFinish,
      refreshHud: () => this._refreshHud(),
      quietWater: () => this._quietWater(),
      bank: () => this._bankAndLeave(),
    }).run();
  }

  /** Nothing fires and no water keeps flying once the whistle has gone. */
  private _quietWater(): void {
    waterSound.setFiring(false);
    this._granny.setFiring(false);
    this._fire.showCursor();
    for (const drop of this._waterPool.getChildren()) this._waterPool.killAndHide(drop);
    this._jet.update(this.time.now, this._gunSprite.getNozzleWorldPosition(), false, this._gun);
  }

  /** Banks the finished gig, bow coins included, and hands over to the results screen. */
  private _bankAndLeave(): void {
    gigEnded(this._world.id, this._gig.index, this._reward.stars > 0);
    const resultData = bankGig({
      world: this._world,
      gig: this._gig,
      score: this._reward.coins,
      stars: this._reward.stars,
      peakFullSpinners: this._peakFullSpinners,
      totalSpinners: this._spinners.length,
      reachedFrenzy: this._frenzy.reached,
      heldBoost: this._gun.coinBoost,
    });
    this.scene.stop('HUDScene');
    // Anything going wrong on the way to the next gig must still leave the player somewhere: the
    // results screen (2026-12-07: a playtester's game sat on "Superstar!" for eleven seconds).
    try {
      if (this._walkOn(resultData)) return;
    } catch (error) {
      console.error('[walk-through]', error);
    }
    this.scene.start('ResultsScene', resultData);
  }

  /** Goes straight on to the next gig or a newly opened world; false when the results screen should show. */
  private _walkOn(resultData: GigResultData): boolean {
    const onward = walkThroughStop(resultData, saveManager.load());
    if (!onward) return false;
    sampleBank.hurryBands(); // the next worlds' bands: fetched now, so they are ready when one opens
    const handed = handOverNow();
    // A granny who has just joined takes the stage at once: nobody was going to Home to find her.
    const joined = resultData.joinedGrannies ?? [];
    const granny = joined[joined.length - 1];
    if (granny) new UnlockManager(saveManager).selectGranny(granny);
    const save = saveManager.load();
    this.scene.start('GameScene', {
      grannyId: save.selectedGrannyId,
      gunId: save.selectedGunId,
      worldId: onward.stop.venueId,
      gig: onward.stop.gig,
      playerClicked: true,
      walkedOn: true,
      news: {
        granny,
        // A blaster won and celebrated in the gig needs no second announcement.
        blaster: handed && handed.id !== this._prize?.wonId ? handed.id : undefined,
        stars: { before: totalStars(save) - resultData.newStars, after: totalStars(save) },
      },
    });
    return true;
  }

  private _refreshHud(): void {
    const goal = this._worldGoal;
    this._hud.refresh(
      buildHudData({
        timeRemainingMs: this._timeRemainingMs,
        roundMs: this._gig.seconds * 1000,
        now: this.time.now,
        cannon: this._cannon,
        gun: this._gun,
        spinners: this._spinners,
        reward: this._reward,
        blasterGoal: this._prize?.hud(this._reward.displayedCoins(this.time.now)) ?? null,
        worldGoal: goal
          ? {
              id: goal.id,
              starsLeft: Math.max(
                0,
                goal.needed - Math.max(0, this._reward.stars - goal.bestBefore),
              ),
            }
          : null,
      }),
    );
  }

  /** The stretch of stepping stones this gig opens on, when the gig before it won stars. */
  private _tourSpan(): ReturnType<typeof tourSpan> {
    const stars = this._news?.stars;
    return stars ? tourSpan(WORLD_DEFS, stars.before, stars.after) : null;
  }

  /** How long a walked-on gig waits before GO: long enough for the tour beat and any cards. */
  private _openingBeatMs(): number | undefined {
    const span = this._tourSpan();
    const cards = this._news?.granny ? NEWS_BEAT_MS : 0;
    const beat = Math.max(cards, span ? tourBeatMs(span) : 0);
    return beat > 0 ? beat : undefined;
  }

  /** What was won on the way in: Granny's hop along the stones, and a card for a granny or a blaster. */
  private _showNews(): void {
    const span = this._tourSpan();
    if (span) showTourBeat(this, span, this._grannyId);
    const granny = this._news?.granny;
    if (granny) showNews(this, { granny }, span ? ROW_UNDER_STRIP : undefined);
  }
}
