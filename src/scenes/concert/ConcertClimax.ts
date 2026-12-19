/**
 * The Concert's climax, the third padlock: a flash and a hit-stop with every instrument turning
 * gold, the comet smashing the last padlock, the cage shattering, the bandleader leaping to the
 * stage and dancing under a rain of coins through the Splash Frenzy, then a bow, and the tour bus.
 * A press from 0.8 s in (a skip pictogram shows then) skips the rest, and the climax ends by itself
 * at CLIMAX_MAX_MS: either way the Frenzy's remaining pay is paid as if it had run.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import { view } from '../../utils/view';
import type { PadlockPicture } from '../show/ShowCage';
import { shatterCage } from '../show/climax/CageShatter';
import { LOCK_BREAK, MONEY, SHATTER } from '../show/climax/climax.data';
import { CLIMAX_ART } from '../show/climax/climaxArt';
import type { ClimaxFx } from '../show/climax/ClimaxFx';
import { ClimaxGold } from '../show/climax/ClimaxGold';
import {
  LEAP_GAP_MS,
  particleCount,
  rainSchedule,
  SHATTER_GAP_MS,
  THIRD_COMET_AT_MS,
  type RainDrop,
} from '../show/climax/climaxRules';
import { panOf } from '../show/climax/padlockBreak';
import { SkipTrigger } from '../show/climax/SkipTrigger';
import type { ConcertKit } from './concertKit.types';
import { FRIEND_LAND_SHARE } from './concertHud.data';
import { concertLeaderSpot } from './concertLeaderSpot';
import { CLIMAX_BOW_MS, CLIMAX_RAIN_AT_MS } from './padlock.data';
import { climaxSkippable, climaxTimedOut } from './padlockRules';
import { ClimaxSkipHint } from './ClimaxSkipHint';

/** The rain starts this far above the top of the screen, px. */
const RAIN_OVERSHOOT = 40;

/** What the climax needs. */
export interface ConcertClimaxDeps {
  readonly scene: Phaser.Scene;
  readonly kit: ConcertKit;
  readonly fx: ClimaxFx;
  /** Starts a hit-stop. */
  readonly freeze: () => void;
  /** Breaks the last padlock (the comet, the swell, the burst and its bonus), then calls `then`. */
  readonly breakLock: (pic: PadlockPicture | null, then: () => void) => void;
  /** The climax is over: the bus may come. */
  readonly onDone: () => void;
}

export class ConcertClimax {
  private readonly _gold: ClimaxGold;
  private readonly _skip: SkipTrigger;
  private readonly _hint: ClimaxSkipHint;
  private _playing = false;
  private _ended = false;
  /** The cage has burst (a skip before that bursts it at once). */
  private _shattered = false;
  private _startedAt = 0;
  private _rain: readonly RainDrop[] = [];
  private _rainIndex = 0;
  private _rainMs = 0;

  constructor(private readonly _d: ConcertClimaxDeps) {
    this._gold = new ClimaxGold(_d.scene, () => _d.kit.wall.spinners, !_d.fx.lowPower);
    this._skip = new SkipTrigger(_d.scene, () => this._pressed());
    this._hint = new ClimaxSkipHint(_d.scene);
  }

  /** True from the start of the climax until the bus has been called. */
  get playing(): boolean {
    return this._playing;
  }

  /** The third padlock's full band: call as its Frenzy starts. `pic` is the last padlock, or null when there is no cage. */
  start(pic: PadlockPicture | null, time: number): void {
    const { scene, kit, fx } = this._d;
    this._playing = true;
    this._startedAt = time;
    this._skip.arm();
    this._d.freeze();
    fx.flash();
    this._gold.on();
    kit.leader?.setDancing(true);
    const rainMs = Math.max(0, kit.frenzy.remainingMs(time) - CLIMAX_RAIN_AT_MS);
    this._rain = rainSchedule(
      CLIMAX_RAIN_AT_MS,
      CLIMAX_RAIN_AT_MS + rainMs,
      particleCount(MONEY.rainPerSecond, fx.lowPower),
    );
    this._rainIndex = 0;
    this._rainMs = 0;
    scene.time.delayedCall(THIRD_COMET_AT_MS, () =>
      this._d.breakLock(pic, () => scene.time.delayedCall(SHATTER_GAP_MS, () => this._shatter())),
    );
  }

  /** One frame: the gold breathes, the coins rain, and the end of the Frenzy is the end of the climax. */
  update(time: number, delta: number): void {
    this._gold.update(time);
    if (!this._playing || this._ended) return;
    this._rainDown(delta);
    const since = time - this._startedAt;
    if (climaxSkippable(since, false)) this._hint.show();
    if (!this._d.kit.frenzy.active) this._end(false);
    else if (climaxTimedOut(since, this._ended)) this._fastForward(false);
  }

  destroy(): void {
    this._skip.disarm();
    this._hint.destroy();
    this._gold.off();
  }

  /** A press: from a second in, the rest is skipped and paid. */
  private _pressed(): void {
    const { scene } = this._d;
    if (!this._playing || !climaxSkippable(scene.time.now - this._startedAt, this._ended)) return;
    this._fastForward(true);
  }

  /**
   * Pays what is left of the Frenzy at once, cuts it short and finishes. A cage not yet burst bursts
   * now so a skip never leaves it standing; `skipped` leaves at once, otherwise the leader bows first.
   */
  private _fastForward(skipped: boolean): void {
    const { scene, kit } = this._d;
    if (this._ended) return;
    if (!this._shattered) this._shatter();
    const left = kit.frenzy.remainingMs(scene.time.now);
    if (left > 0) kit.pay.update(scene.time.now, left);
    kit.frenzy.cutShort();
    this._end(skipped);
  }

  /** The Frenzy is over (or was skipped): the gold goes, the leader bows, and the bus is called. */
  private _end(skipped: boolean): void {
    if (this._ended) return;
    this._ended = true;
    const { scene, kit } = this._d;
    this._skip.disarm();
    this._hint.destroy();
    this._gold.off();
    kit.leader?.setDancing(false);
    const leave = (): void => {
      this._playing = false;
      this._d.onDone();
    };
    if (skipped) {
      leave();
      return;
    }
    kit.leader?.bow();
    scene.time.delayedCall(CLIMAX_BOW_MS, leave);
  }

  /** The cage shatters: pieces fly, a shockwave rings out, the camera shakes, and the leader leaps. */
  private _shatter(): void {
    if (this._shattered) return;
    this._shattered = true;
    const { scene, kit, fx } = this._d;
    if (this._ended) return;
    kit.leader?.shatterCage((info) => {
      const cx = info.box.x;
      const cy = info.box.footY - info.box.height / 2;
      shatterCage(scene, fx.particles, info, fx.lowPower);
      fx.shardsAt(cx, cy, LOCK_BREAK.shards, SHATTER.speed, CLIMAX_ART.iron);
      fx.ringAt(cx, cy, SHATTER.ringReach);
      fx.glowAt(cx, cy, SHATTER.ringReach);
      fx.shake(SHATTER.shakeMs, SHATTER.shakeIntensity);
      waterSound.impact('metal', panOf(cx), 1);
    });
    scene.time.delayedCall(LEAP_GAP_MS, () => this._leap());
  }

  /** The leader leaps to the stage and lands with a shockwave. */
  private _leap(): void {
    const { kit, fx } = this._d;
    if (this._ended) return;
    const spot = concertLeaderSpot(0);
    // The freed creature lands just beside its broken cage, where the player has been looking.
    const landAt = { x: spot.x + spot.cageWidth * FRIEND_LAND_SHARE, y: spot.footY };
    kit.leader?.leapToStage(
      kit.granny.x,
      (feet) => {
        fx.ringAt(feet.x, feet.y, SHATTER.ringReach * 0.6);
        fx.shardsAt(feet.x, feet.y - 20, LOCK_BREAK.shards / 2, LOCK_BREAK.shardSpeed * 0.6);
        fx.shake(SHATTER.shakeMs / 2, SHATTER.shakeIntensity / 2);
        waterSound.impact('skin', panOf(feet.x), 0.8);
      },
      landAt,
    );
  }

  /** Gold coins fall across the stage as scheduled (pictures only: the Frenzy's double pay is the money). */
  private _rainDown(delta: number): void {
    this._rainMs += delta;
    const height = view.bottom - view.top + RAIN_OVERSHOOT * 2;
    while (this._rainIndex < this._rain.length) {
      const drop = this._rain[this._rainIndex];
      if (!drop || drop.at > this._rainMs) break;
      this._rainIndex += 1;
      this._d.fx.particles.emit({
        texture: CLIMAX_ART.coin,
        x: view.left + drop.xShare * (view.right - view.left),
        y: view.top - RAIN_OVERSHOOT,
        vx: (drop.xShare - 0.5) * 30,
        vy: height / (drop.fallMs / 1000),
        spin: drop.spin,
        lifeMs: drop.fallMs,
        scale0: 0.9,
        scale1: 0.9,
        alpha0: 1,
        alpha1: 0.15,
      });
    }
  }
}
