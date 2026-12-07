/**
 * The end of a gig — docs/REWARD_LOOP.md. The Big Finish has already shown the
 * stars on the wall, so this screen says the score once, quickly, and is then
 * about "what next". Top to bottom, nothing overlapping (`results/resultsLayout`):
 *
 *  1. The score: the coin total and the three stars, one line under them.
 *     A gig with no star is "Almost!" — warm, with how far the first star was.
 *  2. ONE "what next" card: a NEW WORLD card when this gig opened a venue,
 *     otherwise the next gun or granny worth saving for.
 *  3. The tour path: this venue's eight gigs as buttons (an open one starts
 *     that gig), with the next venue as a button.
 *  4. The main button (the only green one: NEXT GIG, a gig that still has
 *     stars to win, or TRY AGAIN; see `results/resultsPlan`), Home, Retry.
 *
 * Poki requires the standard continue to be the most prominent button and
 * never gated (CLAUDE.md §11.3); there is no rewarded option on this screen.
 */

import Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../audio/AudioBus';
import { playStarChime } from '../audio/ResultsMusic';
import { SPRITE_KEYS } from '../assets/keys';
import { GRANNY_DEFS } from '../entities/granny/granny.data';
import type { GrannyDef } from '../entities/granny/granny.types';
import { spawnConfetti } from '../entities/waterParticle/splashVFX';
import { WORLD_DEFS } from '../entities/world/world.data';
import type { WorldDef } from '../entities/world/world.types';
import { adManager } from '../systems/AdManager';
import { markGranniesSeen, markGrannyMet } from '../systems/GrannyJoining';
import { applyGigToMission } from '../systems/Missions';
import {
  currentGig,
  isGigOpen,
  isVenueComplete,
  nextStop,
  recommendedGig,
  starsToGo,
  tourAdvice,
  venueStars,
  type TourStop,
} from '../systems/Progress';
import { nextReward, trialBlaster, type NextReward } from '../systems/Rewards';
import { saveManager } from '../systems/SaveManager';
import { PLAYER_CLICKED, startRoundAfterAdGate } from '../systems/startRound';
import { UnlockManager } from '../systems/UnlockManager';
import type { GameSceneData, GigResultData } from '../types/sceneData';
import { joinsLine } from '../ui/joinsLine';
import { showGrannyEntrance } from '../ui/GrannyEntrance';
import { ResultsScore } from '../ui/ResultsScore';
import { createStatPill, type StatPill } from '../ui/StatPill';
import { showToast } from '../ui/Toast';
import { adBlasterReady, tryGunAfterAd } from '../ui/gunTrial';
import { createTourPath } from '../ui/TourPath';
import { COLOUR } from '../utils/colour';
import { EASE } from '../utils/tween';
import { buildResultsBackdrop } from './results/ResultsBackdrop';
import { buildResultsButtons } from './results/resultsButtons';
import { planMain } from './results/resultsPlan';
import { armWalkOn, createHandover, type Handover } from './results/blasterHandover';
import { ResultsSlot } from './results/ResultsSlot';
import {
  CENTRE_X,
  GRANNY_HEIGHT,
  PATH_CENTRE_Y,
  PILL_X,
  PILL_Y,
  REQUEST_TOAST_X,
  REQUEST_TOAST_Y,
  SCORE_HEIGHT,
  SCORE_TOP,
  SLOT_CENTRE_Y,
  portraitResultsFrame,
} from './results/resultsLayout';
import { view } from '../utils/view';
import { RENDER_SCALE, setSceneCameraFit } from '../config';

const FADE_IN_MS = 300;
const PATH_DELAY_MS = 150;
const START_ALPHA = 0;
const CONFETTI_COLOURS = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.waterBlue, COLOUR.mintGreen];

export class ResultsScene extends Phaser.Scene {
  private _unlocks = new UnlockManager(saveManager);
  private _slot: ResultsSlot | null = null;
  private _handover: Handover | null = null;
  private _granny: Phaser.GameObjects.Image | null = null;
  private _grannyHeight = GRANNY_HEIGHT;
  private _pill!: StatPill;
  /** Phaser reuses scene instances, so this is reset in create() rather than at construction. */
  private _isLeaving = false;
  /** The result this screen last showed, so a restart for the same one is recognised. */
  private _shownFor: GigResultData | null = null;

  constructor() {
    super('ResultsScene');
  }

  create(data: GigResultData): void {
    this._isLeaving = false;
    this._slot = null;
    const passed = data.stars > 0;
    const venue = WORLD_DEFS.find((w) => w.id === data.worldId) ?? WORLD_DEFS[0];
    if (!venue) return;
    const coins = data.score + data.starCoins;

    // Turning the phone starts this screen again with the same result (main.ts): the request must
    // not be counted, or paid, a second time.
    const again = data === this._shownFor;
    this._shownFor = data;
    const mission = again
      ? null
      : applyGigToMission(saveManager.load(), {
          stars: data.stars,
          newStars: data.newStars,
          coins,
        });
    if (mission) saveManager.save(mission.save);
    const save = saveManager.load();
    const requestPaid = mission?.completed ? mission.mission.reward : 0;
    const vaultBefore = save.vault - coins - requestPaid;

    // Upright, the same column is shown a little smaller with the pill above it and Granny below.
    const frame = view.portrait ? portraitResultsFrame(view.width, view.height) : null;
    this._grannyHeight = frame ? frame.granny.height : GRANNY_HEIGHT;
    setSceneCameraFit(
      this,
      frame
        ? (camera) => {
            const now = portraitResultsFrame(view.width, view.height);
            camera.setZoom(RENDER_SCALE * now.zoom);
            camera.centerOn(CENTRE_X, now.centreY);
          }
        : null,
    );
    this._granny = buildResultsBackdrop(
      this,
      data.worldId,
      this._unlocks.getSelectedGrannyId(),
      passed,
      frame,
    );
    const pill = frame ? frame.pill : { x: view.left + PILL_X, y: PILL_Y };
    this._pill = createStatPill(this, pill.x, pill.y, 'coins', vaultBefore);
    const toast = frame ? frame.toast : { x: REQUEST_TOAST_X, y: REQUEST_TOAST_Y };
    const score = new ResultsScore(this, {
      x: CENTRE_X,
      y: SCORE_TOP + SCORE_HEIGHT / 2,
      ribbon: `${venue.name}  ·  ${data.gig + 1}`.toUpperCase(),
      data,
      bestStars: venueStars(save, data.worldId)[data.gig] ?? 0,
    });

    const joined = (data.joinedGrannies ?? []).flatMap(
      (id) => GRANNY_DEFS.find((g) => g.id === id) ?? [],
    );
    const slot = new ResultsSlot(this, {
      newStars: data.newStars,
      joined,
      vaultBefore,
      onGoToVenue: (opened) =>
        void this._play({ venueId: opened.id, gig: currentGig(save, opened.id) }),
      onBuy: (reward) => this._buy(reward),
      onUseGranny: (granny, done) => this._useGranny(granny, done),
    });
    this._slot = slot;
    this._handover = createHandover(this, () => this._refreshReward());

    const here: TourStop = { venueId: data.worldId, gig: data.gig };
    const onward = passed ? nextStop(save, WORLD_DEFS, data.worldId, data.gig) : null;
    const following = this._followingVenue(data.worldId);
    const stars = venueStars(save, data.worldId);
    const recommended = recommendedGig(save, data.worldId);
    const path = createTourPath(this, {
      x: CENTRE_X,
      y: PATH_CENTRE_Y,
      venue,
      stars,
      open: stars.map((_, gig) => isGigOpen(save, data.worldId, gig)),
      played: data.gig,
      recommended,
      onPick: (gig) => void this._play({ venueId: data.worldId, gig }),
      following: following ? { venue: following, starsNeeded: starsToGo(save, following) } : null,
      onGo: (target) => void this._play({ venueId: target.id, gig: currentGig(save, target.id) }),
    });
    path.container.setAlpha(START_ALPHA);

    const plan = planMain({
      passed,
      here,
      onward,
      stars,
      advice: tourAdvice(save, WORLD_DEFS, data.worldId),
      joins: onward ? joinsLine(data.worldId, data.gig, onward) : null,
    });
    // Untouched, the screen goes on by itself: to the next gig, or back into a failed one.
    armWalkOn(this, () => void this._play(plan.target, true));
    buildResultsButtons(this, {
      plan,
      here,
      onPlay: (stop) => void this._play(stop),
      onHome: () => this._toMenu(),
      trial: () => (passed || !adBlasterReady() ? null : trialBlaster(saveManager.load())),
      onTry: (gunId) => void tryGunAfterAd(this, gunId),
    });

    score.start(() => {
      this._pill.setValue(saveManager.load().vault);
      if (requestPaid > 0) {
        showToast(this, toast.x, toast.y, `Request done! +${requestPaid}`);
      }
      if (data.newStars > 0 && isVenueComplete(save, data.worldId)) {
        // Said once: the moment the world's last star lands. The main button already points at the stars left elsewhere.
        showToast(this, CENTRE_X, PATH_CENTRE_Y, `${venue.name} complete!`);
        playStarChime(2);
      }
      slot.reveal();
      this._fadeIn(path.container, PATH_DELAY_MS);
    });
  }

  /**
   * USE HER on a granny's card: her entrance plays; LET'S GO! puts her in the band's front (and on
   * this screen), Later keeps the current one. Either way the entrance has played, so choosing her
   * afterwards is instant.
   */
  private _useGranny(granny: GrannyDef, done: () => void): void {
    showGrannyEntrance(this, {
      grannyId: granny.id,
      onLetsGo: () => {
        saveManager.save(markGranniesSeen(markGrannyMet(saveManager.load(), granny.id)));
        this._unlocks.selectGranny(granny.id);
        const key = SPRITE_KEYS.grannyPose(granny.id, 'front');
        if (this._granny && this.textures.exists(key)) {
          this._granny.setTexture(key);
          this._granny.setScale(this._grannyHeight / this._granny.height);
        }
      },
      onLater: () => saveManager.save(markGrannyMet(saveManager.load(), granny.id)),
      onClosed: done,
    });
  }

  /** The venue after this one on the tour, or null after the last. */
  private _followingVenue(worldId: string): WorldDef | null {
    const index = WORLD_DEFS.findIndex((w) => w.id === worldId);
    return WORLD_DEFS[index + 1] ?? null;
  }

  private _fadeIn(target: Phaser.GameObjects.Container, delay: number): void {
    this.tweens.add({
      targets: target,
      alpha: 1,
      duration: FADE_IN_MS,
      delay,
      ease: EASE.standardOut,
    });
  }

  /** Spends the coins, equips the purchase, celebrates, and moves the card on to the next thing to save for. */
  private _buy(reward: NextReward): void {
    if (!this._unlocks.buy(reward)) return;

    playStarChime(2);
    spawnConfetti(this, CENTRE_X, SLOT_CENTRE_Y, CONFETTI_COLOURS);
    showToast(this, CENTRE_X, PATH_CENTRE_Y, `Unlocked ${reward.name}! ${reward.perk}`);
    this._refreshReward();
  }

  /** The coin pill and the "what next" card, after coins were spent or a blaster handed over. */
  private _refreshReward(): void {
    this._pill.setValue(this._unlocks.getVault());
    this._slot?.showReward(nextReward(saveManager.load()));
  }

  /** Starts a gig through the same between-runs ad gate as every other way into play. */
  private async _play(stop: TourStop, walkOn = false): Promise<void> {
    if (this._isLeaving) return; // double-tap guard while the ad promise is pending
    this._handover?.run(); // a blaster waiting to be handed over goes with her
    this._isLeaving = true;
    const next: GameSceneData = {
      grannyId: this._unlocks.getSelectedGrannyId(),
      gunId: this._unlocks.getSelectedGunId(),
      worldId: stop.venueId,
      gig: stop.gig,
    };
    this._unlocks.selectWorld(stop.venueId);
    // The screen walking on by itself is not the player asking for a break: no ad on that path.
    if (walkOn) return void this.scene.start('GameScene', { ...next, ...PLAYER_CLICKED });
    await startRoundAfterAdGate(adManager, AD_MUTE_HOOKS, (click) =>
      this.scene.start('GameScene', { ...next, ...click }),
    );
  }

  private _toMenu(): void {
    if (this._isLeaving) return;
    this._isLeaving = true;
    this.scene.start('HomeScene');
  }
}
