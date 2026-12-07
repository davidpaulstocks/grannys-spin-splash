/**
 * The results screen's action row. One large green button (what it says and
 * where it goes is `planMain`) is the only green thing on the screen, with
 * round Home (and, when the main button leads elsewhere, Retry) beside it. The
 * line that says why to press it sits ABOVE the main button, inside the screen.
 *
 * While a new blaster can be bought, the green button is GET IT and the way
 * on is a smaller white button beside it (the owner, 2026-12-07): a small
 * child presses the big green button every time, and one who never buys a
 * blaster stops winning stars. Once it is bought the row goes back to normal.
 */

import type Phaser from 'phaser';

import type { TourStop } from '../../systems/Progress';
import { createButton } from '../../ui/Button';
import { drawHomeIcon, drawRetryIcon } from '../../ui/icons';
import { createIconButton } from '../../ui/IconButton';
import {
  ACTIONS_Y,
  CENTRE_X,
  GET_IT_MIN_WIDTH,
  GET_IT_X,
  HOME_X,
  ICON_DIAMETER,
  MAIN_MIN_WIDTH,
  ONWARD_X,
  RETRY_X,
} from './resultsLayout';
import type { MainPlan } from './resultsPlan';

/** The main button's beckoning swell: how far and how long each way, ms. */
const BECKON_SCALE = 1.07;
const BECKON_MS = 520;

export interface ResultsButtonsConfig {
  readonly plan: MainPlan;
  /** The gig just played (what the small Retry icon replays). */
  readonly here: TourStop;
  readonly onPlay: (stop: TourStop) => void;
  readonly onHome: () => void;
  /** After a failed gig: the blaster that may be tried for a video, or null. */
  readonly trial: () => string | null;
  readonly onTry: (gunId: string) => void;
}

/** Builds the row and the line above it. */
export function buildResultsButtons(scene: Phaser.Scene, config: ResultsButtonsConfig): void {
  const { plan, here } = config;
  let row: Phaser.GameObjects.GameObject[] = [];
  const draw = (): void => {
    row.forEach((part) => part.destroy());
    const trialId = config.trial();
    row = trialId
      ? [
          // Help for a player who is stuck (Poki's own advice), on Poki's terms: the free way on is
          // the bigger, green button beside it; the video button is gold with the clapperboard.
          createButton(scene, {
            x: GET_IT_X,
            y: ACTIONS_Y,
            label: plan.label,
            icon: plan.icon,
            variant: 'primary',
            size: 'lg',
            minWidth: GET_IT_MIN_WIDTH,
            onClick: () => config.onPlay(plan.target),
          }),
          createButton(scene, {
            x: ONWARD_X,
            y: ACTIONS_Y,
            label: '',
            variant: 'reward',
            size: 'md',
            showClapperIcon: true,
            onClick: () => config.onTry(trialId),
          }),
        ]
      : [
          createButton(scene, {
            x: CENTRE_X,
            y: ACTIONS_Y,
            label: plan.label,
            icon: plan.icon,
            variant: 'primary',
            size: 'lg',
            minWidth: MAIN_MIN_WIDTH,
            onClick: () => config.onPlay(plan.target),
          }),
        ];
  };
  draw();
  // Poki's first playtests: players who had just earned a star sat on this screen for 12 to 34
  // seconds and left without pressing anything. The way on beckons: it swells and settles, for good.
  const main = row[0];
  if (main) {
    scene.tweens.add({
      targets: main,
      scale: BECKON_SCALE,
      duration: BECKON_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
  if (plan.showRetry) {
    createIconButton(scene, {
      x: RETRY_X,
      y: ACTIONS_Y,
      icon: drawRetryIcon,
      diameter: ICON_DIAMETER,
      onClick: () => config.onPlay(here),
    });
  }
  createIconButton(scene, {
    x: HOME_X,
    y: ACTIONS_Y,
    icon: drawHomeIcon,
    diameter: ICON_DIAMETER,
    onClick: config.onHome,
  });
}
