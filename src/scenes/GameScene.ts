/**
 * Core gameplay loop — orchestrates spinners, Granny, water, the reward
 * loop, and Frenzy for a single gig (CLAUDE.md §7.2, story 1.5). HUDScene
 * runs alongside it as a parallel overlay (CLAUDE.md §7.2) — GameScene
 * feeds it fresh state once per frame; ResultsScene takes over once the
 * round ends.
 */

import { GUN_DEFS } from '../entities/gun/gun.data';
import { totalStars } from '../systems/Progress';
import * as poki from '../poki';
import { sampleBank } from '../audio/orchestra/SampleBank';
import { saveManager } from '../systems/SaveManager';
import { UnlockManager } from '../systems/UnlockManager';
import { adManager } from '../systems/AdManager';
import { gigEnded, gigStarted } from '../systems/funnel';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { audioBus } from '../audio/AudioBus';
import { waterSound } from '../audio/WaterSound';
import type { GigResultData } from '../types/sceneData';
import { bankGig } from './game/bankGig';
import { BigFinish } from './game/BigFinish';
import { stageFor } from './game/BigMessageStage';
import { celebrateBlaster } from './game/BlasterPrize';
import { walkThroughStop } from './game/walkThrough';
import { handOverNow } from './results/blasterHandover';

import { GameSceneRun } from './GameSceneRun';

export class GameScene extends GameSceneRun {
  /** GO: the clock, pay tick, visitors and groove start, and Poki is told gameplay has begun (after a real click). */
  protected _beginGig(): void {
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
  protected _pauseGame(): void {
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
  protected _endRound(): void {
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
  protected _quietWater(): void {
    waterSound.setFiring(false);
    this._granny.setFiring(false);
    this._fire.showCursor();
    for (const drop of this._waterPool.getChildren()) this._waterPool.killAndHide(drop);
    this._jet.update(this.time.now, this._gunSprite.getNozzleWorldPosition(), false, this._gun);
  }

  /** Banks the finished gig, bow coins included, and hands over to the results screen. */
  protected _bankAndLeave(): void {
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
  protected _walkOn(resultData: GigResultData): boolean {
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
}
