/**
 * The SKIP button of the gun reveal: there from the film's first frame, so
 * nobody has to sit through it (the owner: "it's a bit boring to have to
 * wait"). Pressing it jumps straight to the numbers and the USE IT / Later
 * buttons. It sits above the film (which fills the screen in its close-up)
 * rather than inside it, and goes once the numbers are up.
 */

import type Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { createButton } from '../Button';
import { REVEAL_DEPTH } from './revealTiming';

/** The button's centre: the bottom-right corner of the 1280x720 box the reveal is drawn in. */
const SKIP_FROM_RIGHT = 140;
const SKIP_FROM_BOTTOM = 76;
const SKIP_MIN_WIDTH = 200;

/** Adds the button over the reveal and returns it; destroy it when there is nothing left to skip. */
export function addSkipButton(
  scene: Phaser.Scene,
  onSkip: () => void,
): Phaser.GameObjects.Container {
  return createButton(scene, {
    x: GAME_WIDTH - SKIP_FROM_RIGHT,
    y: GAME_HEIGHT - SKIP_FROM_BOTTOM,
    label: '',
    icon: 'skip',
    variant: 'secondary',
    size: 'lg',
    minWidth: SKIP_MIN_WIDTH,
    onClick: onSkip,
  }).setDepth(REVEAL_DEPTH + 1);
}
