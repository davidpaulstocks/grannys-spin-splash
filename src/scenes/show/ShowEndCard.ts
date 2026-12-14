/**
 * The end card of a show: "Almost!" with the bandleader's cage still padlocked when the place was
 * not passed, the stars for the acts completed, the coins this show earned and the bank they were
 * added to (counted up), the next blaster offered when it can be bought (a gold BUY button) or,
 * after an "Almost!" always (with its bar of coins when it cannot), a chest of coins on a first
 * passing, and two picture buttons (a play triangle to go on, a home icon). It goes on by itself,
 * with a bar closing under the buttons to show it (systems/autoAdvance.ts): after a pass to the
 * map, after an "Almost!" back into the place. A BUY on the card holds the move-on for a few
 * seconds on an "Almost!" card only (a winning run never waits); pressing it pours the bank into the blaster, then the reveal film plays. Pressing play
 * goes at once; touching an Encore button stops the countdown for good.
 */

import type Phaser from 'phaser';

import { endCountdown } from '../../systems/autoAdvance';
import type { NextReward } from '../../systems/Rewards';
import { CountdownBar } from '../../ui/CountdownBar';
import { drawStarIcon } from '../../ui/icons';
import { createPanel } from '../../ui/Panel';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { formatCount } from '../../utils/formatCount';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';
import { showBlasterPopup } from './BlasterPopup';
import { buildAlmostCage } from './AlmostCage';
import { buildEndButtons, PLAY_MIN_WIDTH } from './EndCardButtons';
import { buildCoinsRow } from './EndCardCoins';
import { buildEndCardOffer } from './EndCardOffer';
import { OFFER_ROW_HEIGHT, STAR_OUTLINE, endCardLayout } from './endCardLayout';
import { EndCountdown } from './EndCountdown';
import { showChest, CHEST_SETTLE_MS } from './ShowChest';
import { introduceLeader } from './ShowLeaderIntro';
import { ACT_COUNT } from './showRules';

/** The countdown bar sits this far below the buttons' row centre, px, and is as wide as the play button. */
const BAR_DROP_PX = 92;

const DEPTH = 500;
/** The card stays this far from the screen's sides, and its buttons this far inside the card. */
const CARD_SIDE_MARGIN = 16;
const CARD_SIDE_PAD = 32;
const DIM_ALPHA = 0.55;
const FADE_MS = 260;
const STAR_SPACING_SHARE = 2.7;
const STAR_UNLIT = 0xd8d4c6;
const STAR_UNLIT_ALPHA = 0.6;
/** On an "Almost!" card the cage stands to the left of the stars, which sit to the right. */
const CAGE_X_OFFSET = -196;
const ALMOST_STARS_X_OFFSET = 86;

/** What the card is shown for. */
export interface ShowEndCardConfig {
  readonly scene: Phaser.Scene;
  /** Acts completed, 0 to 3. */
  readonly stars: number;
  /** Coins this show earned. */
  readonly coins: number;
  /** The coins in the bank before this show paid in, and after it (and its chest). The card counts one up to the other. */
  readonly bankBefore: number;
  readonly bankAfter: number;
  /** The show did not pass the place: "Almost!", the cage with its padlocks on, and a replay by itself. */
  readonly almost: boolean;
  /** The place, for its bandleader's cage. */
  readonly worldId: string;
  /** The next blaster up the ladder, offered with BUY (or its bar of coins): given after an "Almost!", or when it can be bought. */
  readonly offer?: NextReward;
  /** Play, whether pressed or by itself. */
  readonly onPlay: () => void;
  readonly onHome: () => void;
  /** The coins the chest holds, on the card of a show that has just passed its place for the first time. */
  readonly chestCoins?: number;
  /**
   * The Encore button's action, when one is offered (a show that dried out, once): resolves true when a
   * video was shown and the show goes on, false when it was not (nothing at all happens then).
   */
  readonly encore?: () => Promise<boolean>;
  /** The place's bandleader, introduced before the card when this show has just freed it for the first time. */
  readonly introduceLeaderOf?: string;
}

/** The card on screen. */
export interface ShowEndCardHandle {
  /** Takes the card away (an Encore resumes the show). */
  destroy(): void;
}

/**
 * Builds the card over the show. A first freeing first introduces the bandleader (about a second
 * and a half, no tap); the countdown starts as soon as the card is up (the chest plays beside it).
 */
export function showEndCard(config: ShowEndCardConfig): ShowEndCardHandle {
  const offer = config.offer;
  if (offer?.canAfford && !config.almost) return withPopup(config, offer);
  return plainCard(config);
}

/** The big blaster popup first, then the card (without the offer once the blaster is bought). */
function withPopup(config: ShowEndCardConfig, offer: NextReward): ShowEndCardHandle {
  let inner: ShowEndCardHandle | null = null;
  let gone = false;
  const popup = showBlasterPopup(config.scene, offer, (bought) => {
    if (gone) return;
    if (!bought) {
      inner = plainCard(config);
      return;
    }
    const { offer: _spent, ...rest } = config;
    inner = plainCard({
      ...rest,
      bankBefore: Math.max(0, config.bankBefore - offer.cost),
      bankAfter: Math.max(0, config.bankAfter - offer.cost),
    });
  });
  return {
    destroy: () => {
      gone = true;
      for (const part of popup) if (part.active) part.destroy();
      inner?.destroy();
    },
  };
}

function plainCard(config: ShowEndCardConfig): ShowEndCardHandle {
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
  const { scene, stars, almost } = config;
  const offer = config.offer;
  const lay = endCardLayout(
    {
      encore: config.encore !== undefined,
      almost,
      offer: offer !== undefined || config.chestCoins !== undefined,
    },
    view.bottom - view.top,
  );
  // An upright phone is narrower than the card with an Encore beside the others: the card never passes the screen's sides.
  const cardWidth = Math.min(lay.width, view.width - 2 * CARD_SIDE_MARGIN);
  const cx = view.centreX;
  const cy = view.centreY;
  const parts: Phaser.GameObjects.GameObject[] = [];
  const dim = scene.add
    .rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
    .setOrigin(0)
    .setDepth(DEPTH);
  parts.push(dim, ...createPanel(scene, { x: cx, y: cy, width: cardWidth, height: lay.height }));

  if (almost) {
    parts.push(
      scene.add
        .text(
          cx,
          cy + lay.almostY,
          'Almost!',
          textStyle('displayXL', COLOUR_HEX.heatOrange, COLOUR_HEX.ink),
        )
        .setOrigin(0.5),
      ...buildAlmostCage(
        scene,
        config.worldId,
        cx + CAGE_X_OFFSET,
        cy + lay.cageY + lay.cageHeight / 2,
        lay.cageHeight,
        DEPTH + 1,
      ),
    );
  }
  const starsX = almost ? cx + ALMOST_STARS_X_OFFSET : cx;
  for (let i = 0; i < ACT_COUNT; i++) {
    const lit = i < stars;
    const star = scene.add.graphics({
      x: starsX + (i - 1) * lay.starRadius * STAR_SPACING_SHARE,
      y: cy + lay.starY,
    });
    drawStarIcon(star, lay.starRadius + STAR_OUTLINE, COLOUR.ink);
    drawStarIcon(star, lay.starRadius, lit ? COLOUR.sunnyGold : STAR_UNLIT);
    if (!lit) star.setAlpha(STAR_UNLIT_ALPHA);
    parts.push(star);
  }

  const coinsRow = buildCoinsRow(scene, {
    x: cx,
    y: cy + lay.coinsY,
    haul: config.coins,
    bankBefore: config.bankBefore,
    bankAfter: config.bankAfter,
  });
  parts.push(...coinsRow.parts);
  const bank = coinsRow.bank;
  const bankPoint = coinsRow.bankPoint;

  const bar = new CountdownBar(
    scene,
    cx,
    cy + lay.buttonY + BAR_DROP_PX,
    PLAY_MIN_WIDTH,
    DEPTH + 2,
  );
  parts.push(...bar.parts);
  let leaving = false;
  let buying = false;
  let countdown: EndCountdown;
  const go = (): void => {
    if (leaving) return;
    leaving = true;
    config.onPlay();
  };
  const makeCountdown = (withOffer: boolean): EndCountdown =>
    new EndCountdown(scene, bar, endCountdown(almost, config.encore !== undefined, withOffer), go);
  countdown = makeCountdown(offer?.canAfford === true);
  const home = (): void => {
    if (leaving) return;
    leaving = true;
    countdown.stop();
    config.onHome();
  };

  // A chest takes the offer's row first; the offer shows once the chest has given up its coins.
  const offerObjects: Phaser.GameObjects.GameObject[] = offer
    ? buildEndCardOffer({
        scene,
        reward: offer,
        x: cx,
        y: cy + lay.offerY,
        depth: DEPTH + 1,
        hidden: config.chestCoins !== undefined,
        bank: {
          set: (value) => bank.setText(formatCount(value)),
          at: bankPoint,
          have: config.bankAfter,
        },
        onBegin: () => {
          buying = true;
          countdown.stop();
        },
        onClosed: () => {
          if (leaving) return;
          // After a purchase the next try starts straight after the reveal, with the new blaster in Granny's hands; on a passed card the move-on resumes.
          if (almost) go();
          else {
            countdown = makeCountdown(false);
            countdown.arm();
          }
        },
      })
    : [];
  parts.push(...offerObjects);

  parts.push(
    ...buildEndButtons(scene, {
      x: cx,
      y: cy + lay.buttonY,
      maxWidth: cardWidth - 2 * CARD_SIDE_PAD,
      ...(config.encore ? { encore: config.encore } : {}),
      busy: () => leaving || buying,
      leaving: () => leaving,
      onEncore: () => countdown.stop(),
      onPlay: () => {
        countdown.stop();
        go();
      },
      onHome: home,
    }),
  );

  for (const part of parts) if (hasDepth(part) && part !== dim) part.setDepth(DEPTH + 1);
  dim.setAlpha(0).setDepth(DEPTH);
  scene.tweens.add({ targets: dim, alpha: DIM_ALPHA, duration: FADE_MS });
  if (config.chestCoins !== undefined) {
    for (const o of offerObjects)
      (o as Phaser.GameObjects.GameObject & { setVisible(v: boolean): unknown }).setVisible(false);
    const chest = showChest({
      scene,
      x: cx,
      y: cy + lay.offerY,
      slotHeight: OFFER_ROW_HEIGHT,
      depth: DEPTH + 2,
      amount: config.chestCoins,
      onDone: () =>
        scene.time.delayedCall(CHEST_SETTLE_MS, () => {
          for (const c of chest) if (c.active) c.destroy();
          for (const o of offerObjects)
            (o as Phaser.GameObjects.GameObject & { setVisible(v: boolean): unknown }).setVisible(
              true,
            );
        }),
    });
    parts.push(...chest);
  }
  // The chest, the bank's count-up and the offer play while the countdown runs: a winning run never waits for them.
  countdown.arm();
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
