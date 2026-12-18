/**
 * The Concert's rewarded placements, kept out of the scene: the golden gramophone's visits, the
 * doubling of coins after its video (extra coins banked in lumps, a gold ring round the counter)
 * and the rest of the "next one now" chip's cooldown. All of it advances only while play is live.
 */

import Phaser from 'phaser';

import type { ConcertBank } from './ConcertBank';
import type { ConcertKit } from './concertKit.types';
import type { ConcertRun } from './concertFrame';
import { DOUBLE_PAY_EVERY_MS, RING_PULSE_MS, GRAMOPHONE_DEPTH } from './gramophone.data';
import { BAKED_SCALE } from '../../utils/bake';
import { Gramophone } from './Gramophone';
import { ensureRing } from './gramophoneArt';
import { DoubleCoins, GramophoneClock } from './gramophoneRules';
import { askRewarded, itemCooldown } from './rewardedAsk';

const RING_FALLBACK_W = 260;
const RING_H = 56;
const RING_STEP = 40;
/** The ring is centred a little under the number so it holds the income line too and clears the top edge. */
const RING_DROP = 14;
const RING_ALPHA_LOW = 0.55;

export class ConcertAds {
  private readonly _clock = new GramophoneClock();
  private readonly _double = new DoubleCoins();
  private readonly _gramophone: Gramophone;
  private _ring: Phaser.GameObjects.Image | null = null;
  private _lastEarned: number;
  private _owed = 0;
  private _sincePay = 0;
  private _ringKey = '';

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
    private readonly _bank: ConcertBank,
  ) {
    const scene = _kit.scene;
    this._lastEarned = _kit.pay.coins;
    this._gramophone = new Gramophone(
      scene,
      _kit.input,
      () => void this._accept(),
      () => this._clock.dismiss(),
    );
    scene.events.once('shutdown', () => this._gramophone.destroy());
  }

  /** True while coins are doubled. */
  get doubled(): boolean {
    return this._double.active;
  }

  /** Ms of doubling left. */
  get doubledLeftMs(): number {
    return this._double.remainingMs;
  }

  /** Dev tools: the gramophone appears now. */
  summon(): void {
    this._clock.advance(this._clock.nextAtMs - this._clock.playMs, true);
  }

  /** One frame. */
  update(deltaMs: number): void {
    const playing = this._run.started && this._run.live;
    itemCooldown.advance(deltaMs, playing);
    this._double.advance(deltaMs, playing);
    this._clock.advance(deltaMs, playing, this._double.active);
    this._gramophone.float(this._clock.floatMs, this._kit.scene.time.now);
    this._gramophone.update(deltaMs);
    this._doubleCoins(deltaMs);
    this._updateRing();
  }

  private async _accept(): Promise<void> {
    if (!(await askRewarded(this._kit.scene, 'gramophone'))) return;
    this._double.start();
  }

  /** Banks the extra coins half a second's pay brought, in lumps. */
  private _doubleCoins(deltaMs: number): void {
    const earned = this._kit.pay.coins;
    this._owed += this._double.extra(earned - this._lastEarned);
    this._lastEarned = earned;
    this._sincePay += deltaMs;
    if (this._sincePay < DOUBLE_PAY_EVERY_MS) return;
    this._sincePay = 0;
    if (this._owed >= 1) {
      this._bank.give(Math.floor(this._owed));
      this._owed -= Math.floor(this._owed);
    }
  }

  /** A gold ring round the counter while coins are doubled. */
  private _updateRing(): void {
    if (!this._double.active) {
      this._ring?.setVisible(false);
      return;
    }
    const scene = this._kit.scene;
    const counter = this._kit.counter;
    const key = ensureRing(
      scene,
      Math.ceil(Math.max(RING_FALLBACK_W, counter.width) / RING_STEP) * RING_STEP,
      RING_H,
    );
    this._ring ??= scene.add
      .image(0, 0, key)
      .setScale(BAKED_SCALE)
      .setDepth(GRAMOPHONE_DEPTH - 1);
    if (key !== this._ringKey) {
      this._ringKey = key;
      this._ring.setTexture(key);
    }
    const pulse = 0.5 + 0.5 * Math.sin((scene.time.now / RING_PULSE_MS) * Math.PI * 2);
    this._ring
      .setVisible(true)
      .setPosition(counter.x, counter.y + RING_DROP)
      .setAlpha(RING_ALPHA_LOW + (1 - RING_ALPHA_LOW) * pulse);
  }
}
