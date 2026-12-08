/**
 * The end card's coin line: this show's haul ("+N"), then the bank it was added to, counted up
 * (a coin icon and the total: the number the BUY button spends from and the coins pour out of).
 */

import type Phaser from 'phaser';

import { drawCoinIcon } from '../../ui/icons';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';

const COIN_RADIUS = 24;
const COIN_RIM_SHADE = 0.72;
const COIN_TEXT_GAP = 12;
const COINS_GROUP_GAP = 56;
/** The bank's count-up starts after this, ms, and takes this long. */
const COUNT_UP_DELAY_MS = 450;
const COUNT_UP_MS = 800;

/** What the line shows. */
export interface CoinsRowConfig {
  /** The row's centre. */
  readonly x: number;
  readonly y: number;
  readonly haul: number;
  readonly bankBefore: number;
  readonly bankAfter: number;
}

/** The line as built: its objects, the bank's number (which a purchase drains) and where its coin sits. */
export interface CoinsRow {
  readonly parts: Phaser.GameObjects.GameObject[];
  readonly bank: Phaser.GameObjects.Text;
  readonly bankPoint: { readonly x: number; readonly y: number };
}

/** A coin icon at (x, y). */
function coinIcon(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Graphics {
  const coin = scene.add.graphics({ x, y });
  drawCoinIcon(coin, COIN_RADIUS + 2, COLOUR.ink, COLOUR.ink);
  drawCoinIcon(coin, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
  return coin;
}

/** A number in the card's big type, left-aligned about its middle. */
function numberText(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
    .setOrigin(0, 0.5);
}

/** Builds the line and starts the bank's count-up from `bankBefore` to `bankAfter`. */
export function buildCoinsRow(scene: Phaser.Scene, c: CoinsRowConfig): CoinsRow {
  const haul = numberText(scene, `+${formatCount(c.haul)}`);
  const bank = numberText(scene, formatCount(c.bankBefore));
  const widest = numberText(scene, formatCount(c.bankAfter));
  const bankWidth = widest.width;
  widest.destroy();
  const group = (label: number): number => COIN_RADIUS * 2 + COIN_TEXT_GAP + label;
  const left = c.x - (group(haul.width) + COINS_GROUP_GAP + group(bankWidth)) / 2;
  const haulCoin = coinIcon(scene, left + COIN_RADIUS, c.y);
  haul.setPosition(left + COIN_RADIUS * 2 + COIN_TEXT_GAP, c.y);
  const bankLeft = left + group(haul.width) + COINS_GROUP_GAP;
  const bankCoin = coinIcon(scene, bankLeft + COIN_RADIUS, c.y);
  bank.setPosition(bankLeft + COIN_RADIUS * 2 + COIN_TEXT_GAP, c.y);
  if (c.bankAfter !== c.bankBefore) {
    const counter = { v: c.bankBefore };
    scene.tweens.add({
      targets: counter,
      v: c.bankAfter,
      delay: COUNT_UP_DELAY_MS,
      duration: COUNT_UP_MS,
      ease: 'Sine.Out',
      onUpdate: () => bank.setText(formatCount(Math.round(counter.v))),
      onComplete: () => bank.setText(formatCount(c.bankAfter)),
    });
  }
  return {
    parts: [haulCoin, haul, bankCoin, bank],
    bank,
    bankPoint: { x: bankLeft + COIN_RADIUS, y: c.y },
  };
}
