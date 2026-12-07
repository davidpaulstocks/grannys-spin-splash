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
import type { NextReward } from '../../systems/Rewards';
import { createButton } from '../../ui/Button';
import { drawHomeIcon, drawRetryIcon } from '../../ui/icons';
import { createIconButton } from '../../ui/IconButton';
import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import {
  ACTIONS_Y,
  CENTRE_X,
  GET_IT_MIN_WIDTH,
  GET_IT_X,
  HOME_X,
  ICON_DIAMETER,
  JOINS_CENTRE_Y,
  JOINS_MAX_WIDTH,
  MAIN_MIN_WIDTH,
  ONWARD_X,
  RETRY_X,
} from './resultsLayout';
import type { MainPlan } from './resultsPlan';

export interface ResultsButtonsConfig {
  readonly plan: MainPlan;
  /** The gig just played (what the small Retry icon replays). */
  readonly here: TourStop;
  readonly onPlay: (stop: TourStop) => void;
  readonly onHome: () => void;
  /** The new blaster that can be bought right now, or null. Asked again each time the row is drawn. */
  readonly blaster: () => NextReward | null;
  /** GET IT was pressed: buy it and show it off, then call `done` so the row is drawn again. */
  readonly onGet: (reward: NextReward, done: () => void) => void;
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
    const reward = config.blaster();
    const trialId = reward ? null : config.trial();
    row = reward
      ? [
          createButton(scene, {
            x: GET_IT_X,
            y: ACTIONS_Y,
            label: 'GET IT!',
            variant: 'primary',
            size: 'lg',
            minWidth: GET_IT_MIN_WIDTH,
            onClick: () => config.onGet(reward, draw),
          }),
          createButton(scene, {
            x: ONWARD_X,
            y: ACTIONS_Y,
            label: plan.label,
            variant: 'secondary',
            size: 'md',
            onClick: () => config.onPlay(plan.target),
          }),
        ]
      : trialId
        ? [
            // Help for a player who is stuck (Poki's own advice), on Poki's terms: the free way on is
            // the bigger, green button beside it; the video button is gold with the clapperboard.
            createButton(scene, {
              x: GET_IT_X,
              y: ACTIONS_Y,
              label: plan.label,
              variant: 'primary',
              size: 'lg',
              minWidth: GET_IT_MIN_WIDTH,
              onClick: () => config.onPlay(plan.target),
            }),
            createButton(scene, {
              x: ONWARD_X,
              y: ACTIONS_Y,
              label: 'TRY IT',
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
              variant: 'primary',
              size: 'lg',
              minWidth: MAIN_MIN_WIDTH,
              onClick: () => config.onPlay(plan.target),
            }),
          ];
  };
  draw();
  if (plan.showRetry) {
    createIconButton(scene, {
      x: RETRY_X,
      y: ACTIONS_Y,
      icon: drawRetryIcon,
      diameter: ICON_DIAMETER,
      onClick: () => config.onPlay(here),
    });
  }
  addLine(scene, plan.line);
  createIconButton(scene, {
    x: HOME_X,
    y: ACTIONS_Y,
    icon: drawHomeIcon,
    diameter: ICON_DIAMETER,
    onClick: config.onHome,
  });
}

function addLine(scene: Phaser.Scene, line: string | null): void {
  if (!line) return;
  const text = scene.add
    .text(
      CENTRE_X,
      JOINS_CENTRE_Y,
      line,
      textStyle('bodyL', COLOUR_HEX.grannyPink, COLOUR_HEX.cloud),
    )
    .setOrigin(0.5);
  if (text.width > JOINS_MAX_WIDTH) text.setScale(JOINS_MAX_WIDTH / text.width);
}
