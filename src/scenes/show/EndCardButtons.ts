/**
 * The end card's buttons, in a row: an Encore (a gold clapperboard, only when a video is offered),
 * the giant play triangle and a home icon. Pressing play goes at once; touching the Encore button
 * stops the card's countdown for good.
 */

import type Phaser from 'phaser';

import { createButton } from '../../ui/Button';

const BUTTON_GAP = 28;
export const PLAY_MIN_WIDTH = 280;
const HOME_MIN_WIDTH = 200;
const ENCORE_MIN_WIDTH = 200;

/** What the row needs from the card. */
export interface EndButtonsConfig {
  /** The row's centre. */
  readonly x: number;
  readonly y: number;
  /** The Encore's action, when one is offered: resolves true when a video was shown. */
  readonly encore?: () => Promise<boolean>;
  /** True while the card is leaving or a purchase is under way: presses do nothing. */
  readonly busy: () => boolean;
  readonly leaving: () => boolean;
  /** The Encore was touched: the countdown stops for good. */
  readonly onEncore: () => void;
  readonly onPlay: () => void;
  readonly onHome: () => void;
}

/** Builds the row. */
export function buildEndButtons(
  scene: Phaser.Scene,
  c: EndButtonsConfig,
): Phaser.GameObjects.GameObject[] {
  const buttons: { make: (x: number) => Phaser.GameObjects.GameObject; width: number }[] = [];
  const { encore } = c;
  if (encore) {
    let asking = false;
    buttons.push({
      width: ENCORE_MIN_WIDTH,
      make: (x) =>
        createButton(scene, {
          x,
          y: c.y,
          label: '',
          showClapperIcon: true,
          variant: 'reward',
          size: 'xl',
          minWidth: ENCORE_MIN_WIDTH,
          onClick: () => {
            if (asking || c.leaving()) return;
            asking = true;
            c.onEncore();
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
        y: c.y,
        label: '',
        icon: 'play',
        variant: 'primary',
        size: 'xl',
        minWidth: PLAY_MIN_WIDTH,
        onClick: () => {
          if (c.busy()) return;
          c.onPlay();
        },
      }),
  });
  buttons.push({
    width: HOME_MIN_WIDTH,
    make: (x) =>
      createButton(scene, {
        x,
        y: c.y,
        label: '',
        icon: 'home',
        variant: 'secondary',
        size: 'lg',
        minWidth: HOME_MIN_WIDTH,
        onClick: c.onHome,
      }),
  });
  const total = buttons.reduce((sum, b) => sum + b.width, 0) + BUTTON_GAP * (buttons.length - 1);
  let left = c.x - total / 2;
  const made: Phaser.GameObjects.GameObject[] = [];
  for (const b of buttons) {
    made.push(b.make(left + b.width / 2));
    left += b.width + BUTTON_GAP;
  }
  return made;
}
