/**
 * The water turning to money. When the third star fills: the water bar turns gold and pours out
 * as a fountain of coins from the bar's end while its time bonus (the existing pay, no more) is
 * paid in chunks and the coin counter races up; a shower of gold coins rains over the whole stage
 * until the Frenzy ends; and Granny's stream fires gold. Everything shown here is the pay the show
 * already made: the rain and the fountain are only pictures.
 */

import type Phaser from 'phaser';

import type { GunDef } from '../../../entities/gun/gun.types';
import type { WaterParticle } from '../../../entities/waterParticle/WaterParticle';
import { view } from '../../../utils/view';
import type { ShowKit } from '../showKit';
import { GOLD, GOLD_PALE, MONEY } from './climax.data';
import type { ClimaxFx } from './ClimaxFx';
import { particleCount, pourAmounts, pourOwed, rainSchedule, type RainDrop } from './climaxRules';

/** The water left and what it is worth: the bar's share of water and the time bonus in coins. */
export interface PourPlan {
  readonly share: number;
  readonly coins: number;
}

/** Where along the water's length each chunk of the pour comes from, as shares of the water. */
const CHUNK_SPREAD = 2;
/** The rain starts this far above the top of the screen, px. */
const RAIN_OVERSHOOT = 40;

export class ClimaxMoney {
  private _rain: readonly RainDrop[] = [];
  private _rainIndex = 0;
  private _rainMs = 0;
  private _raining = false;
  private _gold = false;
  private _original: GunDef | null = null;
  private _amounts: readonly number[] = [];
  private _paidChunks = 0;
  private readonly _timers: Phaser.Time.TimerEvent[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: ClimaxFx,
    private readonly _kit: ShowKit,
    private readonly _gun: GunDef,
  ) {}

  /** True while the rain is falling. */
  get active(): boolean {
    return this._raining;
  }

  /** The money begins and lasts `rainMs`: the pour (when there is water left), the rain and the gold stream. */
  start(pour: PourPlan | null, rainMs: number): void {
    const { hud } = this._kit;
    if (pour && pour.share > 0) {
      hud.goldWater();
      hud.slideTo(pour.share, 0, MONEY.pourMs, true);
      this._pour(pour);
    }
    const perSecond = particleCount(MONEY.rainPerSecond, this._fx.lowPower);
    this._rain = rainSchedule(0, rainMs, perSecond);
    this._rainIndex = 0;
    this._rainMs = 0;
    this._raining = true;
    this._goldStream(true);
  }

  /** One frame: coins fall as scheduled and the water in flight stays gold. */
  update(deltaMs: number): void {
    if (this._gold) {
      for (const child of this._kit.pool.getChildren() as WaterParticle[]) {
        if (child.active) child.setFillStyle(GOLD, 1);
      }
    }
    if (!this._raining) return;
    this._rainMs += deltaMs;
    while (this._rainIndex < this._rain.length) {
      const drop = this._rain[this._rainIndex];
      if (!drop || drop.at > this._rainMs) break;
      this._rainIndex += 1;
      const height = view.bottom - view.top + RAIN_OVERSHOOT * 2;
      this._fx.particles.emit({
        texture: 'climax-coin',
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
    if (this._rainIndex >= this._rain.length) this._raining = false;
  }

  /** The money is over: the stream is water again. */
  stop(): void {
    this._raining = false;
    this._goldStream(false);
  }

  /** The time bonus paid in chunks along the bar's water, each with a fountain of coins. */
  private _pour(pour: PourPlan): void {
    const { hud, pay } = this._kit;
    this._amounts = pourAmounts(pour.coins, MONEY.chunks);
    this._paidChunks = 0;
    for (let i = 0; i < MONEY.chunks; i++) {
      const timer = this._scene.time.delayedCall((i / MONEY.chunks) * MONEY.pourMs, () => {
        const front = pour.share * (1 - i / MONEY.chunks);
        const at = hud.waterPoint(front);
        const amount = this._amounts[i] ?? 0;
        this._paidChunks = i + 1;
        const spread = hud.waterPoint(
          Math.max(0, front - pour.share / MONEY.chunks / CHUNK_SPREAD),
        );
        if (amount > 0) pay.payBurst([at, spread], amount);
        const flying = particleCount(MONEY.fountainPerChunk, this._fx.lowPower);
        for (let c = 0; c < flying; c++) {
          const k = (c + 0.5) / flying - 0.5;
          this._fx.coin(
            at.x,
            at.y,
            k * MONEY.fountainSpeed * 0.9,
            -MONEY.fountainSpeed * (0.8 + Math.abs(k)),
            900,
            undefined,
            true,
          );
        }
      });
      this._timers.push(timer);
    }
  }

  /** A skip: every chunk not yet paid is paid at once (the same total), the bar is empty and the rain stops. */
  finishNow(): void {
    for (const timer of this._timers) timer.remove(false);
    this._timers.length = 0;
    const owed = pourOwed(this._amounts, this._paidChunks);
    this._paidChunks = this._amounts.length;
    if (owed > 0) this._kit.pay.payBurst([this._kit.hud.waterPoint(0)], owed);
    this._kit.hud.slideTo(0, 0, 1, true);
    this._raining = false;
  }

  /** Granny's stream fires gold (the colour of her blaster in the jet and of each drop), or back. */
  private _goldStream(on: boolean): void {
    const kit = this._kit;
    this._gold = on;
    if (on) {
      this._original = this._gun;
      kit.fire.swapGun({
        gunSprite: kit.gunSprite,
        cannon: kit.cannon,
        gun: { ...this._gun, particleColour: GOLD, accentColour: GOLD_PALE },
      });
    } else if (this._original) {
      kit.fire.swapGun({ gunSprite: kit.gunSprite, cannon: kit.cannon, gun: this._original });
      this._original = null;
    }
  }
}
