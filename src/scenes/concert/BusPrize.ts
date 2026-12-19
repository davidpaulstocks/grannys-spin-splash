/**
 * The place's treasure chest: the bus has stopped at it, which swells, bursts open in
 * a ring of light and a fountain of coins and shows what it held. What it held was granted and
 * saved as the ride opened; a blaster's slam plays later, over the next place (chest/chestHandover.ts).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import { paintedCoin } from '../../ui/coinArt';
import { COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import type { ClimaxFx } from '../show/climax/ClimaxFx';
import { BUS_CHEST_MS, BUS_DEPTH, CHEST } from './bus.data';
import { chestKey } from './busArt';

/** How long the coins fly, ms, and how far the amount rises, px. */
const COIN_LIFE_MS = 900;
const AMOUNT_RISE_PX = 90;
/** The painted heap of coins that lands under the amount: its height, how far under, and its pop-in. */
const HEAP_HEIGHT_PX = 110;
const HEAP_DROP_PX = 40;
const HEAP_POP_MS = 320;
/** A prize this big is a heap; a smaller one a stack. */
const HEAP_FROM_COINS = 1000;

/** What opening the chest needs (what it gave was granted and saved when the ride opened). */
export interface BusPrizeConfig {
  readonly scene: Phaser.Scene;
  readonly fx: ClimaxFx;
  /** The chest's picture on the path (closed); null skips the burst. */
  readonly chest: Phaser.GameObjects.Image | null;
  /** Coins it gave (shown rising out of it), and the blaster, if any (its picture is fetched). */
  readonly coins: number;
  readonly blasterId: string | null;
  /** Where the chest's feet (its bottom middle) are on the screen now, when the chest is inside a scrolling container (else its own x and y). */
  readonly screenAt?: () => { readonly x: number; readonly y: number };
  /** The chest has burst open: the bus may drive on (the blaster's slam plays later, over the next place). */
  readonly onDone: () => void;
}

/** Opens the chest: the burst, then the bus may go on. */
export function openBusPrize(c: BusPrizeConfig): void {
  const { scene, fx, chest } = c;
  if (c.blasterId !== null) fetchGunArt(scene, [c.blasterId]);
  if (chest === null) {
    c.onDone();
    return;
  }
  const rest = chest.scaleX;
  const height = chest.displayHeight;
  scene.tweens.add({
    targets: chest,
    scale: rest * CHEST.punch,
    duration: CHEST.punchMs,
    ease: EASE.bouncy,
    onComplete: () => {
      chest.setTexture(chestKey(scene, true));
      chest.setScale((height * CHEST.punch) / chest.height);
      burst(scene, fx, c.screenAt?.() ?? { x: chest.x, y: chest.y }, chest.displayHeight, c.coins);
      scene.tweens.add({
        targets: chest,
        scale: chest.scaleX / CHEST.punch,
        duration: CHEST.punchMs,
        ease: EASE.standardOut,
      });
    },
  });
  scene.time.delayedCall(BUS_CHEST_MS, c.onDone);
}

/** The burst: a ring and a glow, a fountain of coins and the amount rising out of the chest. */
function burst(
  scene: Phaser.Scene,
  fx: ClimaxFx,
  bottom: { readonly x: number; readonly y: number },
  height: number,
  coins: number,
): void {
  const x = bottom.x;
  const y = bottom.y - height / 2;
  audioOrchestra.accent('golden');
  fx.ringAt(x, y, CHEST.ringReach);
  fx.glowAt(x, y, CHEST.ringReach);
  const count = fx.lowPower ? Math.round(CHEST.coins / 2) : CHEST.coins;
  for (let i = 0; i < count; i++) {
    const spread = (i / (count - 1) - 0.5) * 2;
    fx.coin(
      x,
      y,
      spread * CHEST.coinSpeed * 0.5,
      -CHEST.coinSpeed * (0.7 + 0.3 * Math.abs(Math.sin(i * 1.7))),
      COIN_LIFE_MS,
      undefined,
      true,
    );
  }
  if (coins <= 0) return;
  const amount = scene.add
    .text(
      x,
      y,
      `+${formatCount(coins)}`,
      textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
    )
    .setOrigin(0.5)
    .setDepth(BUS_DEPTH.fx);
  // The painted heap of coins (a stack for a small prize) pops in under the number and fades with it.
  const heap = paintedCoin(
    scene,
    coins >= HEAP_FROM_COINS ? 'coin_heap' : 'coin_stack',
    HEAP_HEIGHT_PX,
  );
  if (heap) {
    const rest = heap.scale;
    heap
      .setPosition(x, y + HEAP_DROP_PX)
      .setDepth(BUS_DEPTH.fx - 1)
      .setScale(rest * 0.2);
    scene.tweens.add({ targets: heap, scale: rest, duration: HEAP_POP_MS, ease: EASE.bouncy });
    scene.tweens.add({
      targets: heap,
      alpha: 0,
      delay: COIN_LIFE_MS,
      duration: 200,
      onComplete: () => heap.destroy(),
    });
  }
  scene.tweens.add({
    targets: amount,
    y: y - AMOUNT_RISE_PX,
    duration: COIN_LIFE_MS,
    ease: EASE.standardOut,
    onComplete: () =>
      scene.tweens.add({
        targets: amount,
        alpha: 0,
        duration: 200,
        onComplete: () => amount.destroy(),
      }),
  });
}
