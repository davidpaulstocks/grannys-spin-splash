/**
 * The end card of a show: the stars for the acts completed, the coins this show earned, and two
 * picture buttons (a play triangle to go on, a home icon). It goes on by itself, with a bar closing
 * under the buttons to show it (systems/autoAdvance.ts): after a star to the map, with none back into
 * the place. Pressing play goes at once; touching an Encore button stops the countdown for good.
 */

import type Phaser from 'phaser';

import { createButton } from '../../ui/Button';
import type { ChestPrize } from './chestRules';
import { STAR_OUTLINE, endCardLayout } from './endCardLayout';
import { showChest, CHEST_SETTLE_MS } from './ShowChest';
import { endCountdown } from '../../systems/autoAdvance';
import { CountdownBar } from '../../ui/CountdownBar';
import { EndCountdown } from './EndCountdown';
import { introduceLeader } from './ShowLeaderIntro';
import { drawCoinIcon, drawStarIcon } from '../../ui/icons';
import { createPanel } from '../../ui/Panel';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';
import { ACT_COUNT } from './showRules';

/** The countdown bar sits this far below the buttons' row centre, px, and is as wide as the play button. */
const BAR_DROP_PX = 92;

const DEPTH = 500;
const DIM_ALPHA = 0.55;
const FADE_MS = 260;
const STAR_SPACING_SHARE = 2.7;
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

/** What the card is shown for. */
export interface ShowEndCardConfig {
  readonly scene: Phaser.Scene;
  /** Acts completed, 0 to 3. */
  readonly stars: number;
  /** The show did not pass the place (one star in the first two places, all three after): "Almost!" and a replay by itself. */
  readonly almost: boolean;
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
  const { scene, stars, coins, almost } = config;
  const lay = endCardLayout(
    config.chest !== undefined,
    config.encore !== undefined,
    view.bottom - view.top,
  );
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
    const star = scene.add.graphics({
      x: cx + (i - 1) * lay.starRadius * STAR_SPACING_SHARE,
      y: cy + lay.starY,
    });
    drawStarIcon(star, lay.starRadius + STAR_OUTLINE, COLOUR.ink);
    drawStarIcon(star, lay.starRadius, lit ? COLOUR.sunnyGold : STAR_UNLIT);
    if (!lit) star.setAlpha(STAR_UNLIT_ALPHA);
    parts.push(star);
  }

  if (almost) {
    const almostText = scene.add
      .text(
        cx,
        cy + ALMOST_ROW_Y,
        'Almost!',
        textStyle('displayM', COLOUR_HEX.softSlate, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    parts.push(almostText);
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

  const bar = new CountdownBar(
    scene,
    cx,
    cy + lay.buttonY + BAR_DROP_PX,
    PLAY_MIN_WIDTH,
    DEPTH + 2,
  );
  parts.push(...bar.parts);
  let leaving = false;
  const go = (): void => {
    if (leaving) return;
    leaving = true;
    config.onPlay();
  };
  const countdown = new EndCountdown(
    scene,
    bar,
    endCountdown(almost, config.encore !== undefined),
    go,
  );
  const home = (): void => {
    if (leaving) return;
    leaving = true;
    countdown.stop();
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
            countdown.stop();
            void encore().then(() => {
              asking = false;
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
          countdown.stop();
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
        y: cy + lay.blasterY,
        slotHeight: lay.blockHeight,
        pictureHeight: lay.pictureHeight,
        depth: DEPTH + 2,
        prize: config.chest,
        grannyAt: config.grannyAt ?? (() => ({ x: cx, y: cy })),
        onDone: () => scene.time.delayedCall(CHEST_SETTLE_MS, () => countdown.arm()),
      }),
    );
  } else {
    countdown.arm();
  }
  return {
    destroy: () => {
      leaving = true;
      countdown.stop();
      for (const part of parts) part.destroy();
    },
  };
}

type Depthed = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Depth;

/** Whether a game object can be given a depth (every visible kind can). */
function hasDepth(object: Phaser.GameObjects.GameObject): object is Depthed {
  return 'setDepth' in object;
}
