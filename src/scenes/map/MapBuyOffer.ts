/**
 * A gold BUY button on the map's BLASTER card, where its bar of coins would be, whenever the next blaster on the ladder can be
 * bought (owner, 2026-12-08: no one will visit the shop, so a spend moment must be offered where
 * the player is). Pressing it pours the coins from the coin pill into the card, then the blaster's
 * reveal film plays, then the map is built again from the new save.
 */

import type Phaser from 'phaser';

import type { NextReward } from '../../systems/Rewards';
import { createButton } from '../../ui/Button';
import { pourCoins } from '../../ui/CoinPour';
import { buyGunWithReveal } from '../../ui/gunPurchase';
import { formatCount } from '../../utils/formatCount';

/** The button's width, px, and how it breathes while it waits. */
const MIN_WIDTH = 170;
const PULSE_SCALE = 1.07;
const PULSE_MS = 420;
const POUR_DEPTH = 40;

/** What the offer needs. */
export interface MapBuyOfferConfig {
  readonly scene: Phaser.Scene;
  /** The BLASTER card's holder, which the button joins, and the button's centre inside it (it takes the place of the card's bar of coins). */
  readonly holder: Phaser.GameObjects.Container;
  readonly x: number;
  readonly y: number;
  readonly reward: NextReward;
  /** The coin pill's centre, the BLASTER card's centre, and how to set the pill's number. */
  readonly from: { readonly x: number; readonly y: number };
  readonly to: { readonly x: number; readonly y: number };
  readonly setCounter: (value: number) => void;
  /** The reveal has closed: the map should be rebuilt from the save. */
  readonly onBought: () => void;
}

/** Adds the BUY button; returns it. */
export function addMapBuyOffer(c: MapBuyOfferConfig): Phaser.GameObjects.Container {
  const { scene } = c;
  let pressed = false;
  const button = createButton(scene, {
    x: c.x,
    y: c.y,
    label: formatCount(c.reward.cost),
    icon: 'coin',
    variant: 'reward',
    size: 'sm',
    minWidth: MIN_WIDTH,
    onClick: () => {
      if (pressed) return;
      pressed = true;
      button.setVisible(false);
      pourCoins({
        scene,
        from: c.from,
        to: c.to,
        have: c.reward.have,
        price: c.reward.cost,
        setCounter: c.setCounter,
        depth: POUR_DEPTH,
        onDone: () => {
          if (!buyGunWithReveal(scene, c.reward.id, c.onBought)) c.onBought();
        },
      });
    },
  });
  c.holder.add(button);
  scene.tweens.add({
    targets: button,
    scale: PULSE_SCALE,
    duration: PULSE_MS,
    ease: 'Sine.InOut',
    yoyo: true,
    repeat: -1,
  });
  return button;
}
