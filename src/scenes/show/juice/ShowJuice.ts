/**
 * Hit juice (report D3): the chain counter beside the crosshair with its words, a 60 ms hit-stop
 * and a floating "+N" when an instrument arrives at full speed, and a handful of droplets. All of
 * it pays through the existing coin paths.
 */

import type Phaser from 'phaser';

import type { Spinner } from '../../../entities/spinner/Spinner';
import { spawnSparks } from '../../../entities/waterParticle/splashVFX';
import { spawnFloatingText } from '../../../ui/FloatingText';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import type { ShowPay } from '../ShowPay';
import { EdgeGlow } from './EdgeGlow';
import {
  CHAIN_PAY_MAX_LINKS,
  fizzled,
  link,
  linkPay,
  newChain,
  wordFor,
  type ChainState,
} from './chainRules';

/** The hit-stop: how long the show holds still when an instrument reaches full speed, ms. */
const HIT_STOP_MS = 60;
const DEPTH = 215;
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
}

export class ShowJuice {
  private readonly _chain: ChainState = newChain();
  private readonly _text: Phaser.GameObjects.Text;
  private _stopUntil = 0;
  private _best = 0;
  private _paid = 0;
  private readonly _glow: EdgeGlow;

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
  hit(spinner: Spinner | null, time: number): void {
    const id = spinner ? this._d.seatOf(spinner) : -1;
    if (!link(this._chain, time, spinner ? id : -1)) return;
    const n = this._chain.count;
    this._best = Math.max(this._best, n);
    const pay = linkPay(n, this._d.third);
    if (spinner && pay > 0 && this._paid < CHAIN_PAY_MAX_LINKS) {
      this._paid += 1;
      this._d.pay.payBurst([spinner], pay);
    }
    this._show(n);
  }

  /** An instrument has reached full speed: a beat of stillness, droplets and its "+N". */
  arrived(spinner: Spinner, time: number): void {
    this._stopUntil = time + HIT_STOP_MS;
    spawnSparks(this._d.scene, spinner.x, spinner.y, COLOUR.waterBlue);
    spawnFloatingText(
      this._d.scene,
      spinner.x,
      spinner.y - spinner.def.r,
      `+${this._d.pay.fullTick()}`,
      COLOUR_HEX.sunnyGold,
    );
  }

  /** Each frame: the number follows the crosshair, and a chain that has run out fizzles. */
  update(time: number): void {
    const hand = this._d.hand();
    if (fizzled(this._chain, time)) this._text.setVisible(false);
    if (this._chain.count < 2 || !hand) {
      this._text.setVisible(false);
      return;
    }
    this._text.setPosition(hand.x + BESIDE.x, hand.y + BESIDE.y).setVisible(true);
  }

  destroy(): void {
    this._text.destroy();
  }

  private _show(count: number): void {
    const word = wordFor(count);
    this._text.setText(`x${count}`).setScale(1 + Math.min(count, 8) * 0.06);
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
