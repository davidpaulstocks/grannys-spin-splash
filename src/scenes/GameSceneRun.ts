/**
 * The gig scene's frame: update(), what happens when a spinner climbs, a Golden Spinner is claimed or the
 * whole band is full, and the HUD refresh.
 */

import { FULL_BAND_FINALE_MS, FULL_BAND_WINS } from '../config';
import { MAX_SPINNER_SPEED } from '../entities/spinner/spinner.data';
import { Spinner } from '../entities/spinner/Spinner';
import { type GoldenClaim } from '../entities/spinner/GoldenSpinnerSpawner';
import { WaterParticle } from '../entities/waterParticle/WaterParticle';
import { fullBandWon } from '../systems/funnel';
import { audioOrchestra } from '../audio/AudioOrchestra';
import { SpinnerState } from '../entities/spinner/spinner.types';
import { spawnFloatingText } from '../ui/FloatingText';
import { COLOUR_HEX } from '../utils/colour';
import { buildHudData } from './game/hudSnapshot';
import { LEVEL_UP_ACCENT } from './game/levelUpAccent';

import { GameSceneBuild } from './GameSceneBuild';

export abstract class GameSceneRun extends GameSceneBuild {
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

  /** A spinner climbed a tier: the orchestra answers, with sparks. Coins come from the pay clock, not from this. */
  protected _onSpinnerLeveledUp(spinner: Spinner, newState: SpinnerState): void {
    audioOrchestra.accent(LEVEL_UP_ACCENT[newState]);
    this._flair.sparkBurst(spinner, newState);
    this._flair.maybeEasterEgg(spinner);
    if (newState === SpinnerState.FULL) {
      this._lights.fullPop(spinner);
      this._flair.maybeEncourage();
    }
  }

  /** Pays out a Golden Spinner the player just took to FULL (CLAUDE.md §1's timed bonus spawn). */
  protected _onGoldenClaimed(claim: GoldenClaim): void {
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

  /**
   * The whole band is at full speed: SPLASH FRENZY, and (`FULL_BAND_WINS`) after a short finale
   * the gig is won there and then, the rest of the clock paid out as coins.
   */
  protected _onFullBand(): void {
    this._frenzy.start();
    if (!FULL_BAND_WINS) return;
    this.time.delayedCall(FULL_BAND_FINALE_MS * this._talents.frenzyLength, () => {
      if (this._roundOver || !this._started) return;
      fullBandWon(this._world.id, this._gig.index);
      this._reward.fullBandWin(this._timeRemainingMs);
      this._timeRemainingMs = 0;
    });
  }

  protected _refreshHud(): void {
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
}
