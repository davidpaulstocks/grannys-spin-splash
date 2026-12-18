/**
 * The gig scene's setup: create() builds the wall, Granny, the water, the reward loop, the overlays and
 * the count-in; the prize, taste and news helpers belong to it.
 */

import Phaser from 'phaser';

import {
  GAME_HEIGHT,
  GAME_WIDTH,
  GRANNY_Y_FROM_BOTTOM,
  LOW_POWER,
  WATER_PARTICLE_MAX_POOL,
} from '../config';
import { GUN_DEFS } from '../entities/gun/gun.data';
import { PowerUpSpawner } from '../entities/powerup/PowerUpSpawner';
import { WORLD_DEFS } from '../entities/world/world.data';
import { buildWall, wallAreaFor } from '../entities/world/wallBuilder';
import { totalStars, venueStars } from '../systems/Progress';
import { drawWorldBackground } from '../entities/world/worldBackgrounds';
import { Granny } from '../entities/granny/Granny';
import { playRoundIntro } from '../entities/granny/roundIntro';
import { Gun } from '../entities/gun/Gun';
import { GoldenSpinnerSpawner } from '../entities/spinner/GoldenSpinnerSpawner';
import { WaterParticle } from '../entities/waterParticle/WaterParticle';
import { WaterCannon } from '../entities/waterParticle/WaterCannon';
import { InputManager } from '../systems/InputManager';
import { nextReward } from '../systems/Rewards';
import { saveManager } from '../systems/SaveManager';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { resolveScore } from '../audio/scores';
import { waterSound } from '../audio/WaterSound';
import { WaterJet } from '../entities/waterParticle/WaterJet';
import type { GunDef } from '../entities/gun/gun.types';
import { CountIn } from './game/CountIn';
import { bindPauseHandlers } from './game/pauseHandlers';
import { blasterBadgePoint } from '../ui/BarPrizes';
import { BlasterTaste } from './game/BlasterTaste';
import { BlasterPrize } from './game/BlasterPrize';
import { NEWS_BEAT_MS, ROW_UNDER_STRIP, showNews } from './game/NewsCard';
import { tourBeatMs, tourSpan } from './game/prizeRules';
import { showTourBeat } from './game/TourBeat';
import { FirstRunGuide } from './game/FirstRunGuide';
import { LevelUpFlair } from './game/LevelUpFlair';
import { GoalCard } from './game/GoalCard';
import { lightShowFor, NO_LIGHT_SHOW } from './game/LightShow';
import { MusicReactions } from './game/MusicReactions';
import { PowerUpEffects } from './game/PowerUpEffects';
import { RewardLoop } from './game/RewardLoop';
import { VisitorDirector } from './game/VisitorDirector';
import { WaterCollisions } from './game/WaterCollisions';
import type { HUDScene } from './HUDScene';
import { fromBottom } from '../utils/view';

import { GameSceneState } from './GameSceneState';

export abstract class GameSceneBuild extends GameSceneState {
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

  /**
   * A taste of the next blaster up the ladder, mid-gig (`BlasterTaste`). Not in the opening gig,
   * which is short and teaching the game.
   */
  protected _createTaste(): BlasterTaste | null {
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
  protected _createPrizes(): void {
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
  protected _holdBlaster(gun: GunDef): void {
    this._gunSprite.destroy();
    this._gunSprite = new Gun(this, gun.id, gun.handScale);
    this._cannon = new WaterCannon(this, gun, this._waterPool);
    this._jet.drawBehind(this._gunSprite);
    this._fire.swapGun({ gunSprite: this._gunSprite, cannon: this._cannon, gun });
    this._collisions.setGun(gun);
  }

  /** The stretch of stepping stones this gig opens on, when the gig before it won stars. */
  protected _tourSpan(): ReturnType<typeof tourSpan> {
    const stars = this._news?.stars;
    return stars ? tourSpan(WORLD_DEFS, stars.before, stars.after) : null;
  }

  /** How long a walked-on gig waits before GO: long enough for the tour beat and any cards. */
  protected _openingBeatMs(): number | undefined {
    const span = this._tourSpan();
    const cards = this._news?.granny ? NEWS_BEAT_MS : 0;
    const beat = Math.max(cards, span ? tourBeatMs(span) : 0);
    return beat > 0 ? beat : undefined;
  }

  /** What was won on the way in: Granny's hop along the stones, and a card for a granny or a blaster. */
  protected _showNews(): void {
    const span = this._tourSpan();
    if (span) showTourBeat(this, span, this._grannyId);
    const granny = this._news?.granny;
    if (granny) showNews(this, { granny }, span ? ROW_UNDER_STRIP : undefined);
  }
}
