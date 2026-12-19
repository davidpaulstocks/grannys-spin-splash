/**
 * The first Splash Frenzy of a session pays a visible gift for a newcomer (Poki playtests,
 * 2026-12-19: the first Frenzy did not feel like a reward): a gold egg drops onto the band, wobbles
 * and pops open in a coin shower that flies to the counter, and the coins are paid. It never takes
 * the stream or the stage away from the player. Rules: momentumRules.ts; numbers: momentum.data.ts.
 */

import Phaser from 'phaser';

import { spawnConfetti } from '../../../entities/waterParticle/splashVFX';
import { bakeCoinOr } from '../../../ui/coinArt';
import { drawCoinIcon } from '../../../ui/icons';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import type { ConcertBank } from '../ConcertBank';
import { CONCERT_ECONOMY } from '../concertEconomy';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import { bandCentre } from '../padlockRules';
import { GIFT } from './momentum.data';
import { giftCoins, giftDue } from './momentumRules';

const EGG_KEY = 'concert-gift-egg';
const COIN_KEY = 'concert-gift-coin';
const CONFETTI_COLOURS = [COLOUR.sunnyGold, COLOUR.grannyPink, COLOUR.mintGreen] as const;
const STRIPE_SHARE = 0.34;
const RIM_PX = 4;

/** Whether a gift has been given this session (it comes once). */
let giftedThisSession = false;

export class FirstFrenzyGift {
  private _frenzyBefore = false;
  private _pending: Phaser.Time.TimerEvent | null = null;
  private readonly _live: Phaser.GameObjects.Image[] = [];
  /** How many gifts have been paid (dev tools). */
  paid = 0;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
    private readonly _bank: ConcertBank,
    private readonly _completedPlaces: number,
  ) {
    const scene = _kit.scene;
    bakeGraphics(scene, EGG_KEY, Math.max(GIFT.halfW, GIFT.halfH) + RIM_PX, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillEllipse(0, 0, GIFT.halfW * 2, GIFT.halfH * 2);
      g.fillStyle(COLOUR.grannyPink, 1).fillRect(
        -GIFT.halfW * 0.86,
        -GIFT.halfH * STRIPE_SHARE * 0.5,
        GIFT.halfW * 1.72,
        GIFT.halfH * STRIPE_SHARE,
      );
      g.lineStyle(RIM_PX, COLOUR.ink, 1).strokeEllipse(0, 0, GIFT.halfW * 2, GIFT.halfH * 2);
    });
    bakeCoinOr(scene, COIN_KEY, 'coin_mini', GIFT.coinHalf, (g) => {
      drawCoinIcon(g, GIFT.coinHalf - RIM_PX, COLOUR.ink, COLOUR.ink);
      drawCoinIcon(g, GIFT.coinHalf - RIM_PX * 2, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, 0.72));
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._destroy());
  }

  /** One frame: the Frenzy beginning for the first time sends the egg after a short wait. */
  update(): void {
    const now = this._kit.frenzy.active;
    if (giftDue(now, this._frenzyBefore, giftedThisSession, this._completedPlaces)) {
      giftedThisSession = true;
      this._pending = this._kit.scene.time.delayedCall(GIFT.delayMs, () => this._drop());
    }
    this._frenzyBefore = now;
  }

  private _drop(): void {
    const { _kit: kit, _run: run } = this;
    if (run.leaving) return;
    const band = kit.wall.spinners.map((s) => ({ x: s.x, y: s.y }));
    const to = bandCentre(band, { x: kit.counter.x, y: kit.counter.y + GIFT.dropPx });
    const egg = addBaked(kit.scene, EGG_KEY)
      .setDepth(GIFT.depth)
      .setPosition(to.x, to.y - GIFT.dropPx)
      .setAlpha(0);
    this._live.push(egg);
    kit.scene.tweens.add({
      targets: egg,
      y: to.y,
      alpha: 1,
      duration: GIFT.dropMs,
      ease: 'Bounce.easeOut',
      onComplete: () => this._wobble(egg),
    });
  }

  private _wobble(egg: Phaser.GameObjects.Image): void {
    const scene = this._kit.scene;
    scene.tweens.add({
      targets: egg,
      angle: { from: -GIFT.wobbleDeg, to: GIFT.wobbleDeg },
      duration: GIFT.wobbleMs / 6,
      yoyo: true,
      repeat: 2,
      onComplete: () => this._pop(egg),
    });
  }

  private _pop(egg: Phaser.GameObjects.Image): void {
    const { _kit: kit, _run: run, _bank: bank } = this;
    const scene = kit.scene;
    const { x, y } = egg;
    egg.destroy();
    this._live.splice(this._live.indexOf(egg), 1);
    spawnConfetti(scene, x, y, CONFETTI_COLOURS, GIFT.depth + 1);
    const seated = kit.wall.spinners.length;
    const price =
      seated < run.totalSeats ? CONCERT_ECONOMY.seatPrice(run.placeId, seated + 1) : null;
    const coins = giftCoins(price);
    for (let i = 0; i < GIFT.coins; i++) {
      const coin = addBaked(scene, COIN_KEY)
        .setDepth(GIFT.depth + 1)
        .setPosition(x, y);
      this._live.push(coin);
      const spread = (i / (GIFT.coins - 1) - 0.5) * 2;
      scene.tweens.add({
        targets: coin,
        x: x + spread * GIFT.burstPx,
        y: y - GIFT.burstPx * (0.4 + 0.6 * Math.random()),
        duration: GIFT.burstMs,
        ease: 'Quad.easeOut',
        onComplete: () =>
          scene.tweens.add({
            targets: coin,
            x: kit.counter.x,
            y: kit.counter.y,
            scale: BAKED_SCALE * 0.5,
            delay: i * GIFT.flyStaggerMs,
            duration: GIFT.flyMs,
            ease: 'Quad.easeIn',
            onComplete: () => {
              this._live.splice(this._live.indexOf(coin), 1);
              coin.destroy();
            },
          }),
      });
    }
    // The coins are paid as the first of them lands, so the counter jumps with the shower.
    scene.time.delayedCall(GIFT.burstMs + GIFT.flyMs, () => {
      bank.give(coins);
      this.paid++;
    });
  }

  private _destroy(): void {
    this._pending?.remove(false);
    for (const o of this._live) {
      this._kit.scene.tweens.killTweensOf(o);
      o.destroy();
    }
    this._live.length = 0;
  }
}
