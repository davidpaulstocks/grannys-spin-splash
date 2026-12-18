/**
 * The coin fountain: on every pay tick each paying instrument throws a small
 * gold coin that pops up off it and flies to the coin counter at the top of
 * the screen (docs/REWARD_LOOP.md). It is only the picture of the payout —
 * the counter's number is exact whatever is drawn. Coins are pooled; when
 * more instruments pay than the pool has room for, the ones that throw
 * rotate so every instrument is seen to pay regularly.
 *
 * GameScene and HUDScene share the 1280x720 logical space, so the counter's
 * position in the HUD is a position in this scene too.
 */

import type Phaser from 'phaser';

import { bakeCoinOr, bakeSpinFrames } from '../../ui/coinArt';
import { spinIndex } from '../../ui/coinSpinRules';
import { drawCoinIcon } from '../../ui/icons';
import { addBaked, BAKED_SCALE } from '../../utils/bake';
import { scoreCoinPoint } from '../../ui/ScoreBar';
import { COLOUR, shade } from '../../utils/colour';
import { EASE } from '../../utils/tween';

/** The most coins in the air at once. */
const POOL_SIZE = 36;
/** Coin radius at scale 1 (a FULL instrument's coin). */
const COIN_RADIUS = 13;
const COIN_RIM_SHADE = 0.72;
/** Coin scale by how much the instrument pays: SLOW 1, MEDIUM 2, FULL 4. */
const SCALE_BY_PAY: Readonly<Record<number, number>> = { 1: 0.55, 2: 0.78, 4: 1.05 };
const DEFAULT_SCALE = 0.55;
/** Coins stolen or sent back fly as full-speed coins. */
const FULL_PAY = 4;
/** The pop up off the instrument, then the flight to the counter. */
const POP_RISE_PX = 28;
const POP_MS = 100;
const FLIGHT_MS = 350;
/** Throws are spread across this long so a pay tick sprays rather than lands as one clump. */
const SPRAY_MS = 120;
/** Depth: above the wall and its effects, below the HUD scene's own layer. */
const DEPTH = 160;
const COIN_TEXTURE = 'baked-flying-coin';
const SPIN_TEXTURE = 'baked-flying-coin-spin';
const COIN_TEXTURE_MARGIN = 6;

/** How long a coin is in the air from throw to arrival, ms (the HUD number waits this long to show it). */
export const COIN_TRAVEL_MS = POP_MS + FLIGHT_MS + SPRAY_MS;

/** One instrument that paid this tick. */
export interface Payer {
  readonly x: number;
  readonly y: number;
  /** Coins it paid on the tick (1, 2 or 4) — sets the coin's size. */
  readonly pay: number;
}

interface PooledCoin {
  readonly gfx: Phaser.GameObjects.Image;
  busy: boolean;
  /** When it was thrown, and the spin frames and frame it shows (a big painted coin only). */
  born: number;
  frames: readonly string[] | null;
  frame: number;
}

export class CoinFountain {
  private readonly _pool: PooledCoin[] = [];
  /** Where in the payer list the last throw stopped, so a crowded tick carries on from there. */
  private _cursor = 0;
  /** The painted full coin's spin frames, when loaded: a FULL instrument's coin turns through them. */
  private readonly _spin: readonly string[] | null;

  constructor(private readonly _scene: Phaser.Scene) {
    // One coin, drawn once: thirty coins traced every frame were a quarter of a busy gig's drawing.
    // The small painted coin when it is loaded (the many small payers), else the drawn one.
    const half = COIN_RADIUS + COIN_TEXTURE_MARGIN;
    bakeCoinOr(_scene, COIN_TEXTURE, 'coin_mini', half, (g) => {
      drawCoinIcon(g, COIN_RADIUS + 2, COLOUR.ink, COLOUR.ink);
      drawCoinIcon(g, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
    });
    this._spin = bakeSpinFrames(_scene, SPIN_TEXTURE, half);
    for (let i = 0; i < POOL_SIZE; i++) {
      this._pool.push({
        gfx: addBaked(_scene, COIN_TEXTURE).setDepth(DEPTH).setVisible(false),
        busy: false,
        born: 0,
        frames: null,
        frame: 0,
      });
    }
  }

  /** Coins in the air right now. */
  get alive(): number {
    return this._pool.filter((c) => c.busy).length;
  }

  /**
   * Throws a coin from each of `payers`, or from as many as the pool has room for, rotating who goes.
   * They fly to `to` (the gig's score counter unless a scene with its own coin bank says where).
   */
  throwCoins(payers: readonly Payer[], to?: { readonly x: number; readonly y: number }): void {
    if (payers.length === 0) return;
    const free = this._pool.filter((c) => !c.busy);
    const count = Math.min(free.length, payers.length);
    for (let i = 0; i < count; i++) {
      const payer = payers[(this._cursor + i) % payers.length];
      const coin = free[i];
      if (payer && coin) this._launch(coin, payer, (SPRAY_MS * i) / Math.max(1, count), to);
    }
    this._cursor = (this._cursor + count) % payers.length;
  }

  /** Flies `count` coins from `from` to `to` (the counter to a thief), from the same pool. */
  flyCoins(
    from: { readonly x: number; readonly y: number },
    to: { readonly x: number; readonly y: number },
    count: number,
  ): void {
    const free = this._pool.filter((c) => !c.busy).slice(0, count);
    free.forEach((coin, i) =>
      this._launch(coin, { x: from.x, y: from.y, pay: FULL_PAY }, (SPRAY_MS * i) / free.length, to),
    );
  }

  private _launch(
    coin: PooledCoin,
    payer: Payer,
    delayMs: number,
    to: { readonly x: number; readonly y: number } = scoreCoinPoint(),
  ): void {
    const scene = this._scene;
    const scale = SCALE_BY_PAY[payer.pay] ?? DEFAULT_SCALE;
    coin.busy = true;
    // A FULL instrument's coin is the big painted one and spins; the small ones are the mini coin.
    coin.frames = payer.pay >= FULL_PAY ? this._spin : null;
    coin.frame = 0;
    coin.born = scene.time.now + delayMs;
    coin.gfx.setTexture(coin.frames?.[0] ?? COIN_TEXTURE);
    coin.gfx
      .setPosition(payer.x, payer.y)
      .setScale(scale * 0.4 * BAKED_SCALE)
      .setVisible(true)
      .setAlpha(0);
    scene.tweens.add({
      targets: coin.gfx,
      y: payer.y - POP_RISE_PX,
      scale: scale * BAKED_SCALE,
      alpha: 1,
      delay: delayMs,
      duration: POP_MS,
      ease: EASE.standardOut,
      onUpdate: () => this._turn(coin),
      onComplete: () => {
        scene.tweens.add({
          targets: coin.gfx,
          x: to.x,
          y: to.y,
          scale: scale * 0.7 * BAKED_SCALE,
          duration: FLIGHT_MS,
          ease: EASE.standardIn,
          onUpdate: () => this._turn(coin),
          onComplete: () => {
            coin.gfx.setVisible(false);
            coin.busy = false;
          },
        });
      },
    });
  }

  /** Swaps a spinning coin to the frame for its age: a texture swap, no tween of its own. */
  private _turn(coin: PooledCoin): void {
    if (!coin.frames) return;
    const at = spinIndex(this._scene.time.now - coin.born);
    const key = coin.frames[at];
    if (key && at !== coin.frame) {
      coin.frame = at;
      coin.gfx.setTexture(key);
    }
  }
}
