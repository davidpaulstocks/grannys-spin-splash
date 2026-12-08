/**
 * The SKIP button of the gun reveal: there from the film's first frame, so nobody has to sit
 * through it (the owner: "it's a bit boring to have to wait"; and, seeing it upright, cut off at
 * the screen's edge). It stands at the bottom centre of what the screen shows, always fully on
 * screen, at least `MIN_TAP` tall in screen pixels at any zoom the reveal's camera uses, above the
 * film rather than inside it. Pressing it ends the reveal (a blaster just bought is equipped) or
 * jumps a preview to its numbers.
 */

import type Phaser from 'phaser';

import { createButton } from '../Button';
import { MIN_TAP } from '../menu/menuFrame';
import { view } from '../../utils/view';
import { revealFrame } from './revealTiming';
import { REVEAL_DEPTH } from './revealTiming';
import { skipButtonSpot } from './skipRules';

const SKIP_MIN_WIDTH = 200;
/** The `lg` button's own height, px. */
const LG_HEIGHT = 84;

/** Adds the button over the reveal and returns it; destroy it when there is nothing left to skip. */
export function addSkipButton(
  scene: Phaser.Scene,
  onSkip: () => void,
): Phaser.GameObjects.Container {
  const frame = revealFrame();
  // What the screen shows ends at the view's bottom edge, scaled about its middle by the camera's zoom.
  const bottom = view.centreY + view.height / 2 / frame.zoom;
  const spot = skipButtonSpot(frame.zoom, bottom, view.centreX, LG_HEIGHT, MIN_TAP);
  return createButton(scene, {
    x: spot.x,
    y: spot.y,
    label: '',
    icon: 'skip',
    variant: 'secondary',
    size: 'lg',
    minWidth: SKIP_MIN_WIDTH,
    onClick: onSkip,
  })
    .setScale(spot.scale)
    .setDepth(REVEAL_DEPTH + 1);
}
