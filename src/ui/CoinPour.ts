/**
 * The spend moment (owner, 2026-12-08: "There is no transaction moment. No big spend moment which
 * gives that feeling of splashing cash"): a stream of coins pours from the coin counter into the
 * blaster's picture while the counter's number drains by the price, with a cash-register run of
 * the orchestra's accents (the coins' chimes, then a cheer as the last lands). It is only the
 * picture of a purchase: the caller makes the purchase when `onDone` runs. Pure timing is in
 * `coinPourRules.ts`.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../audio/AudioOrchestra';
import { addBaked, bakeGraphics } from '../utils/bake';
import { COLOUR, shade } from '../utils/colour';
import { EASE } from '../utils/tween';
import { drawCoinIcon } from './icons';
import { coinPourPlan, drainedValue } from './coinPourRules';

const KEY = 'coin-pour-coin';
const COIN_RADIUS = 16;
const COIN_RIM_SHADE = 0.72;
const RIM_PX = 2;

/** What a pour needs. */
export interface CoinPourConfig {
  readonly scene: Phaser.Scene;
  /** Where the coins leave from (the counter) and where they land (the blaster's picture). */
  readonly from: { readonly x: number; readonly y: number };
  readonly to: { readonly x: number; readonly y: number };
  /** The number the counter shows before, and what the purchase takes from it. */
  readonly have: number;
  readonly price: number;
  /** Sets the counter's number for a frame of the drain. */
  readonly setCounter: (value: number) => void;
  readonly depth: number;
  /** Every coin has landed and the counter has drained. */
  readonly onDone: () => void;
}

/** Bakes the one coin picture (once per scene run). */
function ensureCoin(scene: Phaser.Scene): void {
  if (scene.textures.exists(KEY)) return;
  bakeGraphics(scene, KEY, COIN_RADIUS + RIM_PX * 2, (g) => {
    drawCoinIcon(g, COIN_RADIUS + RIM_PX, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(g, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
  });
}

/** Runs the pour. The coins fly in an arc from the counter to the picture, one after another; the number falls as they leave. */
export function pourCoins(c: CoinPourConfig): void {
  const { scene } = c;
  ensureCoin(scene);
  const plan = coinPourPlan(c.price);
  audioOrchestra.accent('golden');
  const state = { t: 0 };
  scene.tweens.add({
    targets: state,
    t: 1,
    duration: plan.totalMs,
    ease: 'Sine.In',
    onUpdate: () => c.setCounter(drainedValue(c.have, c.price, state.t)),
    onComplete: () => c.setCounter(Math.max(0, c.have - c.price)),
  });
  for (let i = 0; i < plan.coins; i++) {
    const delay = i * plan.gapMs;
    const lift = plan.lift * (0.6 + ((i * 7) % 5) / 5);
    const side = ((i * 3) % 5) - 2;
    scene.time.delayedCall(delay, () => {
      if (!scene.sys.isActive()) return;
      const coin = addBaked(scene, KEY).setPosition(c.from.x, c.from.y).setDepth(c.depth);
      const flight = { t: 0 };
      scene.tweens.add({
        targets: flight,
        t: 1,
        duration: plan.flightMs,
        ease: EASE.standardOut,
        onUpdate: () => {
          const u = flight.t;
          coin.setPosition(
            c.from.x + (c.to.x - c.from.x) * u + side * 14 * Math.sin(u * Math.PI),
            c.from.y + (c.to.y - c.from.y) * u - lift * Math.sin(u * Math.PI),
          );
          coin.setAlpha(u > 0.85 ? (1 - u) / 0.15 : 1);
        },
        onComplete: () => coin.destroy(),
      });
      if (i % plan.chimeEvery === 0)
        audioOrchestra.accent('combo', 1 + Math.floor(i / plan.chimeEvery));
    });
  }
  scene.time.delayedCall(plan.totalMs + plan.flightMs, () => {
    if (!scene.sys.isActive()) return;
    audioOrchestra.accent('cheer');
    c.onDone();
  });
}
