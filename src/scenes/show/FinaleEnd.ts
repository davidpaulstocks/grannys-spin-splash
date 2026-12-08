/**
 * The end of the Grand Finale: after the bow, the coins it paid count up over the stage for a
 * moment, with a ring of confetti, and then the map (a tap goes at once). No stars and no chest.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../audio/AudioOrchestra';
import { drawCoinIcon } from '../../ui/icons';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';

/** How long the coins stay up before the map, and how a card fades in, ms. */
export const FINALE_END_MS = 2800;
const FADE_MS = 300;
const DIM_ALPHA = 0.5;
const DEPTH = 500;
const COIN_RADIUS = 40;
const COIN_RIM_SHADE = 0.72;
const COIN_TEXT_GAP = 22;
const POP_FROM = 0.4;

/** What the end needs. */
export interface FinaleEndConfig {
  readonly scene: Phaser.Scene;
  /** The coins the show paid. */
  readonly coins: number;
  /** Go to the map. */
  readonly onDone: () => void;
}

/** Shows the coins and goes on to the map by itself, or at a tap. */
export function finaleEnd(c: FinaleEndConfig): void {
  const { scene } = c;
  const dim = scene.add
    .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
    .setOrigin(0)
    .setDepth(DEPTH)
    .setAlpha(0);
  const label = scene.add
    .text(0, 0, `+${formatCount(c.coins)}`, textStyle('displayL', COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0, 0.5)
    .setDepth(DEPTH + 1);
  const rowWidth = COIN_RADIUS * 2 + COIN_TEXT_GAP + label.width;
  const left = view.centreX - rowWidth / 2;
  const coin = scene.add.graphics({ x: left + COIN_RADIUS, y: view.centreY }).setDepth(DEPTH + 1);
  drawCoinIcon(coin, COIN_RADIUS + 3, COLOUR.ink, COLOUR.ink);
  drawCoinIcon(coin, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
  label.setPosition(left + COIN_RADIUS * 2 + COIN_TEXT_GAP, view.centreY);
  const parts = [coin, label];
  for (const part of parts) part.setScale(POP_FROM).setAlpha(0);
  scene.tweens.add({ targets: dim, alpha: DIM_ALPHA, duration: FADE_MS });
  scene.tweens.add({
    targets: parts,
    scale: 1,
    alpha: 1,
    duration: FADE_MS * 1.5,
    ease: EASE.bouncy,
  });
  audioOrchestra.accent('cheer');
  let gone = false;
  const go = (): void => {
    if (gone) return;
    gone = true;
    c.onDone();
  };
  scene.time.delayedCall(FINALE_END_MS, go);
  scene.input.once('pointerdown', go);
}
