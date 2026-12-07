/**
 * Final-countdown tick + shake (2026-09-12, restored from the
 * prototype — direct user feedback: "urgency building as the clock
 * counts down" was missing). The vignette and the pink pulse live in HUDScene's
 * `UrgencyOverlay`, keyed off the same `secondsRemaining` value. This owns what
 * only GameScene can: the world camera shake, the SFX trigger and (2026-11-27)
 * the big count-down numbers, which are messages on the scene's one stage so
 * they never overprint SPLASH FRENZY or the finish (CLAUDE.md §7.1).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import {
  COUNTDOWN_TICK_SHAKE_DURATION_MS,
  COUNTDOWN_TICK_SHAKE_INTENSITY,
  FINAL_COUNTDOWN_SECONDS,
  URGENT_COUNTDOWN_SECONDS,
} from '../../config';
import { showCountdownNumber } from './stageMessages';

export class CountdownUrgency {
  /** Last whole second the tick/shake fired for — guards against re-firing every frame within the same second. */
  private _lastSecond = -1;

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Forgets the last tick — covers first boot and a "Play Again" restart alike. */
  reset(): void {
    this._lastSecond = -1;
  }

  /**
   * Ticks and shakes once per whole second inside the urgent window, and puts
   * the big number on the stage. ("20 SECONDS!" was removed 2026-12-07: most gigs are 20 seconds
   * long, so it landed on the gig's first second, over whatever was being announced.) There is no
   * "TIME'S UP!" (the Big Finish says it).
   */
  update(timeRemainingMs: number): void {
    const seconds = Math.ceil(timeRemainingMs / 1000);
    if (seconds > URGENT_COUNTDOWN_SECONDS || seconds === this._lastSecond) return;
    this._lastSecond = seconds;
    if (seconds > 0) showCountdownNumber(this._scene, String(seconds), seconds);

    const final = seconds <= FINAL_COUNTDOWN_SECONDS;
    audioOrchestra.tick(final);
    this._scene.cameras.main.shake(
      final ? COUNTDOWN_TICK_SHAKE_DURATION_MS.final : COUNTDOWN_TICK_SHAKE_DURATION_MS.normal,
      final ? COUNTDOWN_TICK_SHAKE_INTENSITY.final : COUNTDOWN_TICK_SHAKE_INTENSITY.normal,
    );
  }
}
