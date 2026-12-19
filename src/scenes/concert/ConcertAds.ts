/**
 * The Concert's rewarded placements, kept out of the scene: the golden gramophone, called by
 * EVENTS (a padlock about to break, a weather front starting; never a clock) and at most once per
 * place, and the doubling of coins after its video (extra coins banked in lumps, a gold ring round
 * the counter). Poki lists internal ad timers as an anti-pattern, so none decides an offer.
 * Floating and doubling advance only while play is live.
 */

import Phaser from 'phaser';

import type { ConcertBank } from './ConcertBank';
import type { ConcertKit } from './concertKit.types';
import type { ConcertRun } from './concertFrame';
import { DOUBLE_PAY_EVERY_MS, RING_PULSE_MS, GRAMOPHONE_DEPTH } from './gramophone.data';
import { PADLOCKS } from './concert.data';
import { padlockWaiting } from './padlockRules';
import { BAKED_SCALE } from '../../utils/bake';
import { Gramophone } from './Gramophone';
import { ensureRing } from './gramophoneArt';
import {
  DoubleCoins,
  GramophoneVisit,
  rewardedOffersOpen,
  type OfferEvent,
} from './gramophoneRules';
import { padlocksBroken } from './concertState';
import { saveManager } from '../../systems/SaveManager';
import { askRewarded, gramophonePlaces } from './rewardedAsk';
import { rewardedPacer } from './rewardedPacer';

const RING_FALLBACK_W = 260;
const RING_H = 56;
const RING_STEP = 40;
/** The ring is centred a little under the number so it holds the income line too and clears the top edge. */
const RING_DROP = 14;
const RING_ALPHA_LOW = 0.55;

export class ConcertAds {
  private readonly _visit = new GramophoneVisit(gramophonePlaces);
  private _wasWaiting = false;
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
      () => this._visit.dismiss(),
      _kit.gramophone,
      () => {
        const rows = _kit.wall.spinners;
        const top = rows.reduce((a, b) => (b.y < a.y ? b : a), rows[0]);
        return top ? { y: top.y, r: top.def.r * top.scaleX } : null;
      },
    );
    scene.events.once('shutdown', () => {
      this._gramophone.destroy();
      rewardedPacer.release('gramophone');
    });
  }

  /** True while coins are doubled. */
  get doubled(): boolean {
    return this._double.active;
  }

  /** The gramophone is floating or its card is open (another thing waits for it). */
  get offerOut(): boolean {
    return this._visit.floatMs !== null || this._gramophone.cardOpen;
  }

  /** Ms of doubling left. */
  get doubledLeftMs(): number {
    return this._double.remainingMs;
  }

  /** Dev tools: the gramophone appears now (as if a padlock were about to break). */
  summon(): void {
    this.onEvent('padlock', true);
  }

  /**
   * A moment that may call the gramophone: a padlock about to break, or a weather front starting
   * (the scheduler calls this with 'weather'). Once per place; skipped while coins are doubled.
   * `force` (dev tools) ignores the once-per-place rule.
   */
  onEvent(event: OfferEvent, force = false): boolean {
    if (!this._run.started || !this._run.live) return false;
    if (!force && !rewardedOffersOpen(padlocksBroken(saveManager.load()))) return false;
    if (force) {
      gramophonePlaces.delete(this._run.placeId);
      rewardedPacer.reset();
    }
    if (this._visit.floatMs !== null || this._gramophone.cardOpen) return false;
    if (!rewardedPacer.tryClaim('gramophone')) return false;
    const started = this._visit.offer(this._run.placeId, event, this._double.active);
    if (!started) rewardedPacer.release('gramophone');
    return started;
  }

  /** One frame. */
  update(deltaMs: number): void {
    const playing = this._run.started && this._run.live;
    this._double.advance(deltaMs, playing);
    this._watchPadlock();
    this._visit.advance(deltaMs, playing);
    rewardedPacer.advance(deltaMs, playing);
    if (this._visit.floatMs === null && !this._gramophone.cardOpen) {
      rewardedPacer.release('gramophone');
    }
    this._gramophone.float(this._visit.floatMs, this._kit.scene.time.now);
    this._gramophone.update(deltaMs);
    this._doubleCoins(deltaMs);
    this._updateRing();
  }

  /** The moment a padlock (not the last: that is the climax) starts waiting for the full band. */
  private _watchPadlock(): void {
    const run = this._run;
    const waiting =
      run.padlocks < PADLOCKS - 1 &&
      padlockWaiting(run.totalSeats, this._kit.wall.spinners.length, run.padlocks);
    if (waiting && !this._wasWaiting) this.onEvent('padlock');
    this._wasWaiting = waiting;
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
