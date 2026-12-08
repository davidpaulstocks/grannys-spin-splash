/**
 * The end card of a show: the stars for the acts completed, the coins this show earned, and two
 * picture buttons (a play triangle to go on, a home icon). Untouched, it goes on by itself, as the
 * results screen does: after SHOW_END_AUTO_MS, or after ALMOST_AUTO_MS when no act was completed
 * ("Almost!" goes straight back in). A touch anywhere stops the countdown.
 */

import type Phaser from 'phaser';

import { createButton } from '../../ui/Button';
import type { ChestPrize } from './chestRules';
import { showChest, CHEST_SETTLE_MS } from './ShowChest';
import { introduceLeader } from './ShowLeaderIntro';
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
const STAR_RADIUS = 56;
const STAR_OUTLINE_PX = 6;
const STAR_SPACING = 150;
const STAR_UNLIT = 0xd8d4c6;
const STAR_UNLIT_ALPHA = 0.6;
const ALMOST_ROW_Y = -52;
const COIN_RADIUS = 26;
const COIN_RIM_SHADE = 0.72;
const COIN_TEXT_GAP = 16;
const BUTTON_GAP = 28;
const PLAY_MIN_WIDTH = 280;
const HOME_MIN_WIDTH = 200;
const ENCORE_MIN_WIDTH = 200;

/** Where the card's rows stand (from its middle) and how big it is, with and without a chest and an Encore button. */
function layoutFor(chest: boolean, encore: boolean) {
  return {
    width: encore ? 820 : 620,
    height: chest ? 660 : 500,
    starY: chest ? -250 : -150,
    chestY: -50,
    coinsY: chest ? 84 : 14,
    buttonY: chest ? 240 : 150,
  };
}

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
  /** What the chest holds, on the card of a show that has just restored its place for the first time. */
  readonly chest?: ChestPrize;
  /** Where Granny is, for a blaster from the chest to fly to. */
  readonly grannyAt?: () => { x: number; y: number };
  /**
   * The Encore button's action, when one is offered (a show that dried out, once): resolves true when a
   * video was shown and the show goes on, false when it was not (nothing at all happens then).
   */
  readonly encore?: () => Promise<boolean>;
  /** The place's bandleader, introduced before the card when this show has just restored the place for the first time. */
  readonly introduceLeaderOf?: string;
}

/** The card on screen. */
export interface ShowEndCardHandle {
  /** Takes the card away (an Encore resumes the show). */
  destroy(): void;
}

/**
 * Builds the card over the show. A first restoring first introduces the bandleader (about a second
 * and a half, no tap); the countdown starts once the card is up (after the chest has opened, if there is one).
 */
export function showEndCard(config: ShowEndCardConfig): ShowEndCardHandle {
  if (!config.introduceLeaderOf) return buildCard(config);
  let inner: ShowEndCardHandle | null = null;
  let gone = false;
  const intro = introduceLeader({
    scene: config.scene,
    worldId: config.introduceLeaderOf,
    onDone: () => {
      if (!gone) inner = buildCard(config);
    },
  });
  return {
    destroy: () => {
      gone = true;
      for (const part of intro) if (part.active) part.destroy();
      inner?.destroy();
    },
  };
}

/** The card itself. */
function buildCard(config: ShowEndCardConfig): ShowEndCardHandle {
  const { scene, stars, coins } = config;
  const lay = layoutFor(config.chest !== undefined, config.encore !== undefined);
  const cx = view.centreX;
  const cy = view.centreY;
  const parts: Phaser.GameObjects.GameObject[] = [];
  const dim = scene.add
    .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
    .setOrigin(0)
    .setDepth(DEPTH);
  parts.push(dim, ...createPanel(scene, { x: cx, y: cy, width: lay.width, height: lay.height }));

  for (let i = 0; i < ACT_COUNT; i++) {
    const lit = i < stars;
    const star = scene.add.graphics({ x: cx + (i - 1) * STAR_SPACING, y: cy + lay.starY });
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
    y: cy + lay.coinsY,
  });
  drawCoinIcon(coin, COIN_RADIUS + 2, COLOUR.ink, COLOUR.ink);
  drawCoinIcon(coin, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, COIN_RIM_SHADE));
  label.setPosition(cx - rowWidth / 2 + COIN_RADIUS * 2 + COIN_TEXT_GAP, cy + lay.coinsY);
  parts.push(coin, label);

  const countdown: { timer: Phaser.Time.TimerEvent | null } = { timer: null };
  const arm = (): void => {
    countdown.timer?.remove();
    const ms = stars > 0 || config.encore ? SHOW_END_AUTO_MS : ALMOST_AUTO_MS;
    countdown.timer = scene.time.delayedCall(ms, () => go());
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
    countdown.timer?.remove();
    config.onHome();
  };
  const buttons: { make: (x: number) => Phaser.GameObjects.GameObject; width: number }[] = [];
  if (config.encore) {
    const encore = config.encore;
    let asking = false;
    buttons.push({
      width: ENCORE_MIN_WIDTH,
      make: (x) =>
        createButton(scene, {
          x,
          y: cy + lay.buttonY,
          label: '',
          showClapperIcon: true,
          variant: 'reward',
          size: 'xl',
          minWidth: ENCORE_MIN_WIDTH,
          onClick: () => {
            if (asking || leaving) return;
            asking = true;
            if (countdown.timer) countdown.timer.paused = true;
            void encore().then((shown) => {
              asking = false;
              if (!shown && countdown.timer) countdown.timer.paused = false;
            });
          },
        }),
    });
  }
  buttons.push({
    width: PLAY_MIN_WIDTH,
    make: (x) =>
      createButton(scene, {
        x,
        y: cy + lay.buttonY,
        label: '',
        icon: 'play',
        variant: 'primary',
        size: 'xl',
        minWidth: PLAY_MIN_WIDTH,
        onClick: () => {
          countdown.timer?.remove();
          go();
        },
      }),
  });
  buttons.push({
    width: HOME_MIN_WIDTH,
    make: (x) =>
      createButton(scene, {
        x,
        y: cy + lay.buttonY,
        label: '',
        icon: 'home',
        variant: 'secondary',
        size: 'lg',
        minWidth: HOME_MIN_WIDTH,
        onClick: home,
      }),
  });
  const total = buttons.reduce((sum, b) => sum + b.width, 0) + BUTTON_GAP * (buttons.length - 1);
  let left = cx - total / 2;
  for (const b of buttons) {
    parts.push(b.make(left + b.width / 2));
    left += b.width + BUTTON_GAP;
  }

  for (const part of parts) if (hasDepth(part)) part.setDepth(DEPTH + 1);
  dim.setAlpha(0).setDepth(DEPTH);
  scene.tweens.add({ targets: dim, alpha: DIM_ALPHA, duration: FADE_MS });
  if (config.chest) {
    parts.push(
      ...showChest({
        scene,
        x: cx,
        y: cy + lay.chestY,
        depth: DEPTH + 2,
        prize: config.chest,
        grannyAt: config.grannyAt ?? (() => ({ x: cx, y: cy })),
        onDone: () => scene.time.delayedCall(CHEST_SETTLE_MS, arm),
      }),
    );
  } else {
    arm();
  }
  // Touching anywhere stops the countdown: the player is reading it. Armed a moment late, so the
  // taps of a player still mashing through the finish do not stop it.
  scene.time.delayedCall(ARM_AFTER_MS, () => {
    scene.input.once('pointerdown', () => countdown.timer?.remove());
  });
  return {
    destroy: () => {
      leaving = true;
      countdown.timer?.remove();
      for (const part of parts) part.destroy();
    },
  };
}

type Depthed = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Depth;

/** Whether a game object can be given a depth (every visible kind can). */
function hasDepth(object: Phaser.GameObjects.GameObject): object is Depthed {
  return 'setDepth' in object;
}
