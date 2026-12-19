/**
 * What the Show pays, the way a gig does but with no star targets and no clock: every half second
 * each spinning instrument pays coins by its speed (`GigScore.tick`'s pay clock), times the groove,
 * the blaster's boost and double in Splash Frenzy; an instrument falling out of full speed costs a
 * groove level (except just after an act or a Frenzy); a blast that lands in Frenzy pays on the
 * spot. It shows who paid with the shared coin fountain, flying to the HUD's coin bank. The show's
 * stars are acts, set by the scene, so this also stands in for the reward loop in the Big Finish.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import type { GunDef } from '../../entities/gun/gun.types';
import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { Groove } from '../../systems/Groove';
import { COIN_TRAVEL_MS, CoinFountain } from '../game/CoinFountain';
import { THIEF } from '../../entities/visitor/visitorTuning.data';
import { GigScore, payFor } from '../game/GigScore';

/** A spinner falling out of full speed this soon after the act began is not the player's doing, ms. */
const DROP_OUT_GRACE_MS = 1500;
/** After Splash Frenzy the whole band winds down together; that is the party ending, ms. */
const AFTER_FRENZY_GRACE_MS = 2500;
/** A blast that lands in Splash Frenzy pays this many pay ticks of a full-speed instrument. */
const FRENZY_TAP_TICKS = 2;
/** A visitor's or a bow's coins fly as full-speed coins. */
const COIN_BURST_PAY = 4;

/** What the pay clock needs to know about the scene. */
export interface ShowPayDeps {
  readonly scene: Phaser.Scene;
  readonly gun: GunDef;
  /** The musicians on stage. */
  readonly spinners: () => readonly Spinner[];
  readonly frenzyActive: () => boolean;
  /** Where the coin bank's coin is, so flying coins land on it. */
  readonly coinPoint: () => { readonly x: number; readonly y: number };
}

export class ShowPay {
  readonly groove = new Groove();
  /** Stars for the Big Finish's verdict: the acts completed (set by the scene). */
  stars = 0;
  private readonly _score = new GigScore(() => undefined);
  private readonly _fountain: CoinFountain;
  private _flying: { at: number; amount: number }[] = [];
  private _dropOutsAllowedAt = 0;
  private _stolen = 0;
  /** Every coin pays this many times as much (a golden hour's 2x); 1 is the usual. */
  coinScale = 1;
  /** The Concert's mercy for slow newcomers (mercy/): the pay rises while nothing is bought; 1 is the usual. */
  mercy = 1;
  /** The most the groove may multiply the pay (the Concert's economy is set against a middling groove; the Show leaves it open). */
  grooveCap = Number.POSITIVE_INFINITY;

  /** The groove's multiplier on the pay, capped by `grooveCap`. */
  get grooveFactor(): number {
    return Math.min(this.groove.level, this.grooveCap);
  }
  /** What each musician pays as a multiple of an ordinary one (the Concert's variants); 1 for all by default. */
  payWeight: (spinner: Spinner) => number = () => 1;

  private _gun: GunDef;

  constructor(private readonly _d: ShowPayDeps) {
    this._gun = _d.gun;
    this._fountain = new CoinFountain(_d.scene);
    this.groove.on('levelUp', () => audioOrchestra.accent('combo', this.groove.level));
    this.groove.on('levelDown', () => audioOrchestra.accent('goldenMissed'));
  }

  /** The blaster in hand changed mid-show (bought on the spot): its coin boost pays from now on. */
  setGun(gun: GunDef): void {
    this._gun = gun;
  }

  /** The coin boost of the blaster in hand. */
  get coinBoost(): number {
    return this._gun.coinBoost;
  }

  /** Coins earned this show. */
  get coins(): number {
    return this._score.coins;
  }

  /** One pay tick of a full-speed instrument now: the groove, the blaster's boost and Frenzy included. */
  fullTick(): number {
    return (
      payFor(SpinnerState.FULL) *
      this.grooveFactor *
      this._gun.coinBoost *
      this.coinScale *
      this.mercy *
      (this._d.frenzyActive() ? 2 : 1)
    );
  }

  /** A thief's take: removes up to `amount` coins from the total and flies them from the bank to `to`. Returns what was taken. */
  steal(amount: number, to: { readonly x: number; readonly y: number }): number {
    const taken = this._score.steal(amount);
    if (taken > 0) {
      this._stolen += taken;
      this._fountain.flyCoins(this._d.coinPoint(), to, THIEF.stealFlyCoins);
    }
    return taken;
  }

  /** Where the coin counter's coin is. */
  coinSpot(): { readonly x: number; readonly y: number } {
    return this._d.coinPoint();
  }

  /** The coins stolen since the last call, so the shown bank can fall by them. */
  consumeStolen(): number {
    const stolen = this._stolen;
    this._stolen = 0;
    return stolen;
  }

  /** From `time` on, drop-outs cost nothing for a moment (an act has just begun). */
  graceFrom(time: number): void {
    this._dropOutsAllowedAt = Math.max(this._dropOutsAllowedAt, time + DROP_OUT_GRACE_MS);
  }

  /** Coins straight into the total (the Big Finish's unseen bows). */
  addCoins(amount: number): void {
    this._score.addCoins(amount);
  }

  /** One frame of the show: fills the groove, and on a pay tick pays every instrument and throws their coins. */
  update(time: number, deltaMs: number): void {
    const spinners = this._d.spinners();
    const frenzy = this._d.frenzyActive();
    if (frenzy) {
      this._dropOutsAllowedAt = Math.max(this._dropOutsAllowedAt, time + AFTER_FRENZY_GRACE_MS);
    }
    const full = spinners.filter((s) => s.playingState === SpinnerState.FULL).length;
    this.groove.update(deltaMs, full, spinners.length);
    const multiplier =
      this.grooveFactor * this._gun.coinBoost * this.coinScale * this.mercy * (frenzy ? 2 : 1);
    const paid = this._score.tick(
      deltaMs,
      spinners.map((s) => payFor(s.playingState) * this.payWeight(s)),
      multiplier,
    );
    if (paid <= 0) return;
    this._flying.push({ at: time, amount: paid });
    this._fountain.throwCoins(
      spinners
        .filter((s) => payFor(s.playingState) > 0)
        .map((s) => ({ x: s.x, y: s.y, pay: payFor(s.playingState) * this.payWeight(s) })),
      this._d.coinPoint(),
    );
  }

  /** A spinner changed state: falling out of full speed costs a groove level, outside the grace times. */
  onSpinnerStateChange(from: SpinnerState, to: SpinnerState, time: number): void {
    if (from !== SpinnerState.FULL || to === SpinnerState.FULL) return;
    if (this._d.frenzyActive() || time < this._dropOutsAllowedAt) return;
    this.groove.dropOut(this._d.spinners().length);
  }

  /** `amount` coins straight into the total, thrown as one coin from each of `from`. */
  payBurst(from: readonly { readonly x: number; readonly y: number }[], amount: number): void {
    this._score.addCoins(amount);
    this._flying.push({ at: this._d.scene.time.now, amount });
    this._fountain.throwCoins(
      from.map((p) => ({ x: p.x, y: p.y, pay: COIN_BURST_PAY })),
      this._d.coinPoint(),
    );
  }

  /** A blast that lands during Splash Frenzy pays on the spot. */
  frenzyTap(at: { readonly x: number; readonly y: number }): void {
    const amount = Math.round(
      payFor(SpinnerState.FULL) * FRENZY_TAP_TICKS * this.grooveFactor * this._gun.coinBoost,
    );
    this.payBurst([at], amount);
  }

  /** Splash Frenzy has started: the groove jumps a level. */
  jackpotStarted(): void {
    this.groove.jackpot();
  }

  /** The earned total less the coins still flying to the bank, so the number rises as each coin lands. */
  displayedCoins(time: number): number {
    this._flying = this._flying.filter((f) => time - f.at < COIN_TRAVEL_MS);
    let owed = 0;
    for (const f of this._flying) owed += f.amount;
    return Math.max(0, this._score.coins - owed);
  }
}
