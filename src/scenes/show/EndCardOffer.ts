/**
 * The end card's offer: the next blaster's picture and, beside it, a pulsing gold BUY button (a
 * coin and the price) when the bank can pay, or the bar of coins toward it when it cannot. Pressing
 * BUY pours the bank's coins into the picture, buys the blaster and plays its reveal film.
 */

import type Phaser from 'phaser';

import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import type { NextReward } from '../../systems/Rewards';
import { createButton } from '../../ui/Button';
import { pourCoins } from '../../ui/CoinPour';
import { buyGunWithReveal } from '../../ui/gunPurchase';
import { addRewardPicture, createRewardBar } from '../../ui/RewardParts';
import { COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';

/** The picture's place (from the card's middle) and size; the control stands beside it. */
const OFFER_PICTURE = { dx: -150, width: 190, height: 96 } as const;
const OFFER_CONTROL_DX = 110;
const BAR_WIDTH = 230;
const BAR_HEIGHT = 22;
const PRICE_DROP_PX = 34;
const BUY_MIN_WIDTH = 230;
const BUY_PULSE_SCALE = 1.06;
const BUY_PULSE_MS = 420;
/** The coins fly above everything on the card. */
const POUR_DEPTH_RISE = 6;

/** What the offer needs from the card. */
export interface EndCardOfferConfig {
  readonly scene: Phaser.Scene;
  readonly reward: NextReward;
  /** The row's centre and the card's depth. */
  readonly x: number;
  readonly y: number;
  readonly depth: number;
  /** Starts hidden (a chest has the row first); the card shows the returned objects later. */
  readonly hidden: boolean;
  /** The bank's number to drain and where its coin is, and the bank's total before the purchase. */
  readonly bank: {
    readonly set: (value: number) => void;
    readonly at: { x: number; y: number };
    readonly have: number;
  };
  /** BUY was pressed: the card stops its countdown. */
  readonly onBegin: () => void;
  /** The reveal has closed: the card may go on again. */
  readonly onClosed: () => void;
}

/** Builds the offer; returns everything it made. */
export function buildEndCardOffer(c: EndCardOfferConfig): Phaser.GameObjects.GameObject[] {
  const { scene, reward } = c;
  const made: Phaser.GameObjects.GameObject[] = [];
  const px = c.x + OFFER_PICTURE.dx;
  const place = (): void => {
    const picture = addRewardPicture(scene, px, c.y, OFFER_PICTURE.width, OFFER_PICTURE.height, {
      kind: 'gun',
      id: reward.id,
    });
    if (!picture) return;
    picture.setDepth(c.depth).setVisible(!c.hidden);
    made.push(picture);
  };
  fetchGunArt(scene, [reward.id], place);
  place();
  if (reward.canAfford) {
    let pressed = false;
    const buy = createButton(scene, {
      x: c.x + OFFER_CONTROL_DX,
      y: c.y,
      label: formatCount(reward.cost),
      icon: 'coin',
      variant: 'reward',
      size: 'lg',
      minWidth: BUY_MIN_WIDTH,
      onClick: () => {
        if (pressed) return;
        pressed = true;
        c.onBegin();
        buy.setVisible(false);
        pourCoins({
          scene,
          from: c.bank.at,
          to: { x: px, y: c.y },
          have: c.bank.have,
          price: reward.cost,
          setCounter: c.bank.set,
          depth: c.depth + POUR_DEPTH_RISE,
          onDone: () => {
            if (!buyGunWithReveal(scene, reward.id, c.onClosed)) c.onClosed();
          },
        });
      },
    });
    buy.setDepth(c.depth).setVisible(!c.hidden);
    scene.tweens.add({
      targets: buy,
      scale: BUY_PULSE_SCALE,
      duration: BUY_PULSE_MS,
      ease: 'Sine.InOut',
      yoyo: true,
      repeat: -1,
    });
    made.push(buy);
  } else {
    const track = createRewardBar(scene, {
      x: c.x + OFFER_CONTROL_DX - BAR_WIDTH / 2,
      y: c.y,
      width: BAR_WIDTH,
      height: BAR_HEIGHT,
    });
    track.setProgress(reward.progress);
    track.graphics.setDepth(c.depth).setVisible(!c.hidden);
    const price = scene.add
      .text(
        c.x + OFFER_CONTROL_DX,
        c.y + PRICE_DROP_PX,
        formatCount(reward.cost),
        textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5)
      .setDepth(c.depth)
      .setVisible(!c.hidden);
    made.push(track.graphics, price);
  }
  return made;
}
