/**
 * The end card of a show: the stars for the acts completed, the coins this show earned, and two
 * picture buttons (a play triangle to go on, a home icon). Untouched, it goes on by itself, as the
 * results screen does: after SHOW_END_AUTO_MS, or after ALMOST_AUTO_MS when no act was completed
 * ("Almost!" goes straight back in). A touch anywhere stops the countdown.
 */

import type Phaser from 'phaser';

import { createButton } from '../../ui/Button';
import { drawCoinIcon, drawStarIcon } from '../../ui/icons';
import { createPanel } from '../../ui/Panel';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';
import { ACT_COUNT } from './showRules';

/** The end card goes on by itself after this long, ms. */
export const SHOW_END_AUTO_MS = 5000;
/** A show with no stars goes straight back in after this long, ms. */
export const ALMOST_AUTO_MS = 1800;

const DEPTH = 500;
const DIM_ALPHA = 0.55;
const FADE_MS = 260;
const ARM_AFTER_MS = 500;
const PANEL = { width: 620, height: 500 } as const;
const STAR_RADIUS = 56;
const STAR_OUTLINE_PX = 6;
const STAR_SPACING = 150;
const STAR_UNLIT = 0xd8d4c6;
const STAR_UNLIT_ALPHA = 0.6;
const STAR_ROW_Y = -150;
const COINS_ROW_Y = 14;
const ALMOST_ROW_Y = -52;
const COIN_RADIUS = 26;
const COIN_RIM_SHADE = 0.72;
const COIN_TEXT_GAP = 16;
const BUTTON_ROW_Y = 150;
const BUTTON_GAP = 28;
const PLAY_MIN_WIDTH = 280;
const HOME_MIN_WIDTH = 200;

/** What the card is shown for. */
export interface ShowEndCardConfig {
  readonly scene: Phaser.Scene;
  /** Acts completed, 0 to 3. */
  readonly stars: number;
  /** Coins this show earned. */
  readonly coins: number;
  /** Play, whether pressed or by itself. */
  readonly onPlay: () => void;
  readonly onHome: () => void;
}

/** Builds the card over the show. The countdown starts at once. */
export function showEndCard(config: ShowEndCardConfig): void {
  const { scene, stars, coins } = config;
  const cx = view.centreX;
  const cy = view.centreY;
  const parts: Phaser.GameObjects.GameObject[] = [];
  const dim = scene.add
    .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
    .setOrigin(0)
    .setDepth(DEPTH);
  parts.push(
    dim,
    ...createPanel(scene, { x: cx, y: cy, width: PANEL.width, height: PANEL.height }),
  );

  for (let i = 0; i < ACT_COUNT; i++) {
    const lit = i < stars;
    const star = scene.add.graphics({ x: cx + (i - 1) * STAR_SPACING, y: cy + STAR_ROW_Y });
    drawStarIcon(star, STAR_RADIUS + STAR_OUTLINE_PX, COLOUR.ink);
    drawStarIcon(star, STAR_RADIUS, lit ? COLOUR.sunnyGold : STAR_UNLIT);
    if (!lit) star.setAlpha(STAR_UNLIT_ALPHA);
    parts.push(star);
  }

  if (stars === 0) {
    const almost = scene.add
      .text(
        cx,
        cy + ALMOST_ROW_Y,
        'Almost!',
        textStyle('displayM', COLOUR_HEX.softSlate, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    parts.push(almost);
  }

  const label = scene.add
    .text(0, 0, `+${formatCount(coins)}`, textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
    .setOrigin(0, 0.5);
  const rowWidth = COIN_RADIUS * 2 + COIN_TEXT_GAP + label.width;
  const coin = scene.add.graphics({
    x: cx - rowWidth / 2 + COIN_RADIUS,
    y: cy + COINS_ROW_Y,
  });
  drawCoinIcon(coin, COIN_RADIUS + 2, COLOUR.ink, COLOUR.ink);
  drawCoinIcon(coin, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
  label.setPosition(cx - rowWidth / 2 + COIN_RADIUS * 2 + COIN_TEXT_GAP, cy + COINS_ROW_Y);
  parts.push(coin, label);

  const countdown = {
    timer: scene.time.delayedCall(stars > 0 ? SHOW_END_AUTO_MS : ALMOST_AUTO_MS, () => go()),
  };
  let leaving = false;
  const go = (): void => {
    if (leaving) return;
    leaving = true;
    config.onPlay();
  };
  const home = (): void => {
    if (leaving) return;
    leaving = true;
    countdown.timer.remove();
    config.onHome();
  };
  const play = createButton(scene, {
    x: cx - (HOME_MIN_WIDTH + BUTTON_GAP) / 2,
    y: cy + BUTTON_ROW_Y,
    label: '',
    icon: 'play',
    variant: 'primary',
    size: 'xl',
    minWidth: PLAY_MIN_WIDTH,
    onClick: () => {
      countdown.timer.remove();
      go();
    },
  });
  const homeButton = createButton(scene, {
    x: cx + (PLAY_MIN_WIDTH + BUTTON_GAP) / 2,
    y: cy + BUTTON_ROW_Y,
    label: '',
    icon: 'home',
    variant: 'secondary',
    size: 'lg',
    minWidth: HOME_MIN_WIDTH,
    onClick: home,
  });
  parts.push(play, homeButton);

  for (const part of parts) if (hasDepth(part)) part.setDepth(DEPTH + 1);
  dim.setAlpha(0).setDepth(DEPTH);
  scene.tweens.add({ targets: dim, alpha: DIM_ALPHA, duration: FADE_MS });
  // Touching anywhere stops the countdown: the player is reading it. Armed a moment late, so the
  // taps of a player still mashing through the finish do not stop it.
  scene.time.delayedCall(ARM_AFTER_MS, () => {
    scene.input.once('pointerdown', () => countdown.timer.remove());
  });
}

type Depthed = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Depth;

/** Whether a game object can be given a depth (every visible kind can). */
function hasDepth(object: Phaser.GameObjects.GameObject): object is Depthed {
  return 'setDepth' in object;
}
