/**
 * Drawing pieces of the blaster panel (`GunHero`): its line of words and the action buttons.
 */

import type Phaser from 'phaser';

import { formatCount } from '../systems/Rewards';
import { createButton } from './Button';
import { shake } from './gunCardParts';
import { createRewardBar } from './RewardParts';
import type { GunCardRow, GunCardState } from './gunCardState.types';

export const DISABLED_ALPHA = 0.55;
/** After a purchase the button ignores taps for this long, so it cannot be hammered. */
export const BUTTON_LOCK_MS = 600;
/** Below this panel width the two buttons stack instead of standing side by side. */
export const SIDE_BY_SIDE_WIDTH = 600;
const BUTTON_SIDE_PADDING = 24;
const BUTTON_GAP = 16;
const BUTTON_BOTTOM_INSET = 58;
const STACK_STEP = 94;
/** The price bar's height, and how far its middle stands above the BUY button's top edge. */
const PRICE_BAR_HEIGHT = 20;
export const PRICE_BAR_RESERVE = 34;
/** Half the `lg` button's height. */
const LG_HALF = 42;

/** The row as text, for the current counted values `a` and `b`. */
export function rowText(row: GunCardRow, a: number, b: number): string {
  const first = row.format(a);
  const text =
    row.to === undefined ? `${row.prefix} ${first}` : `${row.prefix} ${first} → ${row.format(b)}`;
  return text.trim();
}

export interface HeroButtonsConfig {
  /** Panel centre x and bottom edge y. */
  readonly x: number;
  readonly bottom: number;
  readonly width: number;
  readonly state: GunCardState;
  /** The action went through (true) or coins were short (false). */
  readonly onAction: () => boolean;
  /** GET IT NOW: watch a video for this blaster. */
  readonly onAd: () => void;
}

/** Mutable lock shared with the hero so a rebuilt panel keeps its 600 ms guard. */
export interface ButtonLock {
  until: number;
}

/** Adds the action buttons, anchored from the panel's bottom edge, to `parent`. */
export function addHeroButtons(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  config: HeroButtonsConfig,
  lock: ButtonLock,
): void {
  const { state, x, bottom, width } = config;
  const owned = state.owned;
  // The next blaster, out of reach: a second button, GET IT NOW (a rewarded video), beside BUY.
  const blastable = !owned && state.canGetByAd === true;
  const sideBySide = width >= SIDE_BY_SIDE_WIDTH;
  const rowY = bottom - BUTTON_BOTTOM_INSET;
  const buyY = blastable && !sideBySide ? rowY - STACK_STEP : rowY;
  const half = (width - BUTTON_SIDE_PADDING * 2 - BUTTON_GAP) / 2;
  const buyX = blastable && sideBySide ? x - (half + BUTTON_GAP) / 2 : x;
  const minWidth = blastable && sideBySide ? half : width - BUTTON_SIDE_PADDING * 2;

  if (state.price === null) {
    const tag = createButton(scene, {
      x,
      y: rowY,
      label: '',
      icon: 'tick',
      variant: 'secondary',
      size: 'lg',
      minWidth,
      onClick: () => undefined,
    });
    tag.setAlpha(DISABLED_ALPHA);
    parent.add(tag);
    return;
  }
  const button = createButton(scene, {
    x: buyX,
    y: buyY,
    label: formatCount(state.price),
    icon: owned ? 'up' : 'coin',
    variant: 'primary',
    size: 'lg',
    minWidth,
    expandHitArea: false,
    onClick: () => {
      if (scene.time.now < lock.until) return;
      lock.until = scene.time.now + BUTTON_LOCK_MS;
      if (!config.onAction()) {
        lock.until = 0;
        shake(scene, button);
      }
    },
  });
  const locked = scene.time.now < lock.until;
  if (!state.canAfford || locked) button.setAlpha(DISABLED_ALPHA);
  if (locked && state.canAfford) {
    scene.time.delayedCall(lock.until - scene.time.now, () => {
      if (button.scene) button.setAlpha(1);
    });
  }
  parent.add(button);
  if (!owned && !state.canAfford && state.progress !== undefined) {
    addPriceBar(
      scene,
      parent,
      buyX,
      buyY - LG_HALF - PRICE_BAR_RESERVE / 2 + PRICE_BAR_HEIGHT / 2,
      minWidth,
      state.progress,
    );
  }
  if (!blastable) return;
  parent.add(
    createButton(scene, {
      x: sideBySide ? x + (half + BUTTON_GAP) / 2 : x,
      y: rowY,
      label: '',
      // Gold with the clapperboard, never green, beside the coin button and the same size (Poki's rules).
      variant: 'reward',
      showClapperIcon: true,
      onClick: config.onAd,
      size: 'lg',
      minWidth,
      expandHitArea: false,
    }),
  );
}

/** The bar of coins held toward the price, drawn above BUY while it cannot be afforded. */
export function addPriceBar(
  scene: Phaser.Scene,
  parent: Phaser.GameObjects.Container,
  x: number,
  y: number,
  width: number,
  progress: number,
): void {
  const bar = createRewardBar(scene, { x: x - width / 2, y, width, height: PRICE_BAR_HEIGHT });
  bar.setProgress(progress);
  parent.add(bar.graphics);
}
