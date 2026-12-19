/**
 * Hit juice (report D3): the chain counter beside the crosshair with its words, a 60 ms hit-stop
 * and a floating "+N" when an instrument arrives at full speed, and a handful of droplets. All of
 * it pays through the existing coin paths.
 */

import { LOW_POWER } from '../../../config';
import type Phaser from 'phaser';

import type { Spinner } from '../../../entities/spinner/Spinner';
import { spawnSparks } from '../../../entities/waterParticle/splashVFX';
import { spawnFloatingText } from '../../../ui/FloatingText';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { sweepStarted } from '../../../systems/funnel';
import type { ShowPay } from '../ShowPay';
import { EdgeGlow } from './EdgeGlow';
import { hitSquash } from './HitSquash';
import {
  CHAIN_PAY_MAX_LINKS,
  CHAIN_PAY_WINDOW_MS,
  fizzled,
  link,
  linkPay,
  newChain,
  sweepId,
  wordFor,
  type ChainState,
} from './chainRules';
import { setTextSafe } from '../../../utils/safeText';

/** The hit-stop: how long the show holds still when an instrument reaches full speed, ms. */
const HIT_STOP_MS = 60;
const DEPTH = 215;
/** A hit this close to the centre (in radii) is a bullseye; at most this many a show; each pays this share of the third-star figure. */
const BULLSEYE_RADII = 0.3;
const BULLSEYE_MAX = 20;
const BULLSEYE_PAY_SHARE = 0.003;
/** The chain number sits this far up and right of the crosshair. */
const BESIDE = { x: 44, y: -44 } as const;

export interface ShowJuiceDeps {
  readonly scene: Phaser.Scene;
  readonly pay: ShowPay;
  /** The show's third-star figure, for the chain's pay. */
  readonly third: number;
  readonly seatOf: (s: Spinner) => number;
  /** Where the hand (the crosshair) is, or null before it has moved. */
  readonly hand: () => { readonly x: number; readonly y: number } | null;
  /** Where the visitors and treats are, so sweeping the aim across one links the chain. */
  readonly visitorPoints?: () => readonly { readonly x: number; readonly y: number }[];
  /** True while the trigger is held. */
  readonly firing?: () => boolean;
}

export class ShowJuice {
  private readonly _chain: ChainState = newChain();
  private readonly _text: Phaser.GameObjects.Text;
  private _stopUntil = 0;
  private _best = 0;
  private _paid = 0;
  private _stars = 0;
  private _swept = false;
  private readonly _glow: EdgeGlow;
  /** Told of every hit on an instrument (null for a blast that missed): the Concert's tosses score a hit at the peak. */
  hitListener: ((spinner: Spinner | null, time: number) => void) | null = null;
  /** The Concert's verb layer (concert/verb): told of every hit on an instrument with where it landed, and of every chain link with its word. */
  verbListener: ((spinner: Spinner, time: number, at?: { x: number; y: number }) => void) | null =
    null;
  chainListener: ((count: number, word: string | null, time: number) => void) | null = null;
  /** The most chain links that pay in each minute (a minute-long window, so a show that never ends cannot pay without end). */
  payCapPerMinute = CHAIN_PAY_MAX_LINKS;
  private _paidFrom = 0;
  /** True: an instrument reaching full speed holds only its own blades still, not the whole show (the Concert). */
  localStop = false;
  fullListener: ((spinner: Spinner, time: number) => void) | null = null;

  constructor(private readonly _d: ShowJuiceDeps) {
    this._glow = new EdgeGlow(_d.scene);
    this._text = _d.scene.add
      .text(0, 0, '', textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0, 0.5)
      .setDepth(DEPTH)
      .setVisible(false);
  }

  /** True while the hit-stop holds the show still. */
  frozen(time: number): boolean {
    return time < this._stopUntil;
  }

  /** The longest chain this show. */
  get best(): number {
    return this._best;
  }

  /** Water or a blast landed on `spinner` (-1 for a blast that missed everything). */
  hit(
    spinner: Spinner | null,
    time: number,
    at?: { readonly x: number; readonly y: number },
  ): void {
    this.hitListener?.(spinner, time);
    if (spinner) hitSquash(this._d.scene, spinner);
    if (spinner) this.verbListener?.(spinner, time, at);
    if (spinner && at) this._bullseye(spinner, at);
    const id = spinner ? this._d.seatOf(spinner) : -1;
    if (!link(this._chain, time, spinner ? id : -1)) return;
    const n = this._chain.count;
    this._best = Math.max(this._best, n);
    const pay = linkPay(n, this._d.third);
    if (time - this._paidFrom > CHAIN_PAY_WINDOW_MS) {
      this._paidFrom = time;
      this._paid = 0;
    }
    if (spinner && pay > 0 && this._paid < this.payCapPerMinute) {
      this._paid += 1;
      this._d.pay.payBurst([spinner], pay);
    }
    this._show(n);
  }

  /** An instrument has reached full speed: a beat of stillness, droplets and its "+N". */
  arrived(spinner: Spinner, time: number): void {
    if (this.localStop) spinner.stopUntil = time + HIT_STOP_MS;
    else this._stopUntil = time + HIT_STOP_MS;
    spinner.pulse(1);
    this.fullListener?.(spinner, time);
    if (!LOW_POWER) this._d.scene.cameras.main.shake(70, 0.0025);
    spawnSparks(this._d.scene, spinner.x, spinner.y, COLOUR.waterBlue);
    spawnFloatingText(
      this._d.scene,
      spinner.x,
      spinner.y - spinner.def.r,
      `+${Math.max(1, Math.round(this._d.pay.fullTick()))}`,
      COLOUR_HEX.sunnyGold,
    );
  }

  /** Each frame: the number follows the crosshair, and a chain that has run out fizzles. */
  update(time: number): void {
    const hand = this._d.hand();
    if (fizzled(this._chain, time)) this._text.setVisible(false);
    this._sweep(time, hand);
    if (this._chain.count < 2 || !hand) {
      this._text.setVisible(false);
      return;
    }
    this._text.setPosition(hand.x + BESIDE.x, hand.y + BESIDE.y).setVisible(true);
  }

  /** The held aim crossing a visitor or treat is a link (a different "instrument" to the last). */
  private _sweep(time: number, hand: { readonly x: number; readonly y: number } | null): void {
    const d = this._d;
    if (!hand || !d.visitorPoints || !d.firing?.()) return;
    const id = sweepId(d.visitorPoints(), hand);
    if (id < 0 || !link(this._chain, time, id)) return;
    const n = this._chain.count;
    this._best = Math.max(this._best, n);
    if (!this._swept) {
      this._swept = true;
      sweepStarted(n);
    }
    this._show(n);
  }

  destroy(): void {
    this._text.destroy();
  }

  /** A hit near an instrument's centre is a bullseye: a gold star pops and a little extra pays. */
  private _bullseye(spinner: Spinner, at: { readonly x: number; readonly y: number }): void {
    const d = this._d;
    if (Math.hypot(at.x - spinner.x, at.y - spinner.y) > spinner.def.r * BULLSEYE_RADII) return;
    if (this._stars >= BULLSEYE_MAX) return;
    this._stars += 1;
    spawnSparks(d.scene, spinner.x, spinner.y, COLOUR.sunnyGold);
    spawnFloatingText(
      d.scene,
      spinner.x,
      spinner.y - spinner.def.r * 0.4,
      'BULLSEYE!',
      COLOUR_HEX.sunnyGold,
    );
    d.pay.payBurst([spinner], Math.max(1, Math.round(d.third * BULLSEYE_PAY_SHARE)));
  }

  private _show(count: number): void {
    const word = wordFor(count);
    this.chainListener?.(count, word, this._d.scene.time.now);
    setTextSafe(this._text, `x${count}`);
    this._text.setScale(1 + Math.min(count, 8) * 0.06);
    this._d.scene.tweens.add({
      targets: this._text,
      scale: { from: this._text.scale * 1.4, to: this._text.scale },
      duration: 140,
    });
    if (!word) return;
    const hand = this._d.hand();
    if (hand) {
      spawnFloatingText(this._d.scene, hand.x, hand.y - 90, word, COLOUR_HEX.sunnyGold);
    }
    this._glow.pulse(count >= 8 ? COLOUR.heatOrange : COLOUR.sunnyGold);
  }
}
