/**
 * The coin tally of the place-complete beat: a pill with a coin and the player's bank, counting
 * up as a handful of coins fly into it from the medal. Cosmetic: the bank was banked as it was
 * earned, nothing is paid here. A prize chest beside the pill says a prize waits on the road.
 */

import type Phaser from 'phaser';

import { addBaked, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { CLIMAX_ART } from '../../show/climax/climaxArt';
import { chestKey } from '../busArt';
import { BEAT, COMPLETE_DEPTH, SIZE } from './complete.data';
import { COMPLETE_ART } from './completeArt';

const COIN_DRAWN = 32;
const CHEST_HEIGHT = 52;
const BUMP = 1.12;
const ARC_LIFT = 110;

export class CoinTally {
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];
  private readonly _text: Phaser.GameObjects.Text;
  private readonly _coin: Phaser.GameObjects.Image;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _at: { x: number; y: number },
    /** The bank before the bonus (shown from the first frame). */
    private readonly _start: number,
    private readonly _bonus: number,
    hasPrize: boolean,
  ) {
    const depth = COMPLETE_DEPTH.card;
    const plate = addBaked(_scene, COMPLETE_ART.chip).setPosition(_at.x, _at.y).setDepth(depth);
    this._coin = addBaked(_scene, CLIMAX_ART.coin)
      .setPosition(this._coinX(), _at.y)
      .setScale(BAKED_SCALE * (SIZE.coinShown / COIN_DRAWN))
      .setDepth(depth + 1);
    this._text = _scene.add
      .text(
        _at.x + 18,
        _at.y,
        formatCount(_start),
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5)
      .setDepth(depth + 1);
    this._parts.push(plate, this._coin, this._text);
    if (hasPrize) {
      const chest = _scene.add
        .image(_at.x + SIZE.chipWidth / 2 + 44, _at.y, chestKey(_scene, false))
        .setDepth(depth + 1);
      chest.setScale(CHEST_HEIGHT / chest.height);
      this._parts.push(chest);
      _scene.tweens.add({
        targets: chest,
        angle: { from: -8, to: 8 },
        duration: 260,
        yoyo: true,
        repeat: -1,
      });
    }
    this.setAlpha(0);
  }

  /** The tally appears (showing the real bank) and the bonus flies into it from `from`, coin after coin, the count rising with each. */
  start(from: { x: number; y: number }, onLand: () => void): void {
    this.setAlpha(1);
    const flights = this._bonus > 0 ? BEAT.coinFlights : 0;
    for (let i = 0; i < flights; i++) {
      this._scene.time.delayedCall(i * BEAT.coinGapMs, () => this._fly(from, i, flights, onLand));
    }
  }

  /** Fades every piece to `alpha` over `ms` (0 ms: at once). */
  fadeTo(alpha: number, ms: number): void {
    if (ms <= 0) return this.setAlpha(alpha);
    this._scene.tweens.add({ targets: this._parts, alpha, duration: ms });
  }

  setAlpha(alpha: number): void {
    for (const part of this._parts) (part as Phaser.GameObjects.Image).setAlpha(alpha);
  }

  destroy(): void {
    for (const part of this._parts) part.destroy();
    this._parts.length = 0;
  }

  private _coinX(): number {
    return this._at.x - SIZE.chipWidth / 2 + 36;
  }

  private _fly(from: { x: number; y: number }, i: number, count: number, onLand: () => void): void {
    const coin = this._scene.add
      .image(from.x, from.y, CLIMAX_ART.coin)
      .setDepth(COMPLETE_DEPTH.card + 2);
    const run = { t: 0 };
    this._scene.tweens.add({
      targets: run,
      t: 1,
      duration: BEAT.coinFlightMs,
      ease: EASE.standardIn,
      onUpdate: () => {
        coin.setPosition(
          from.x + (this._coinX() - from.x) * run.t,
          from.y + (this._at.y - from.y) * run.t - Math.sin(run.t * Math.PI) * ARC_LIFT,
        );
      },
      onComplete: () => {
        coin.destroy();
        this._text.setText(formatCount(this._start + Math.round((this._bonus * (i + 1)) / count)));
        this._scene.tweens.add({
          targets: this._coin,
          scale: this._coin.scaleX * BUMP,
          duration: 70,
          yoyo: true,
        });
        onLand();
      },
    });
  }
}
