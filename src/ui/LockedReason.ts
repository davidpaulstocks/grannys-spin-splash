/**
 * A tiny picture-only reason a blaster cannot be bought yet: a padlock, then a play triangle
 * ("after the next show"). It pops over the point given and fades; no words.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../utils/colour';
import { drawLockIcon, drawPlayIcon } from './icons';

const SIZE = 40;
const PLAY_RADIUS = 18;
const GAP = 44;
const RISE = 26;
const SHOW_MS = 1100;
const DEPTH = 650;

/** Shows the padlock-and-play badge at (x, y). */
export function showLockedReason(scene: Phaser.Scene, x: number, y: number): void {
  const box = scene.add.container(x, y).setDepth(DEPTH);
  const back = scene.add.graphics();
  back.fillStyle(COLOUR.cloud, 1);
  back.lineStyle(4, COLOUR.ink, 1);
  back.fillRoundedRect(-GAP - 28, -34, GAP * 2 + 56, 68, 34);
  back.strokeRoundedRect(-GAP - 28, -34, GAP * 2 + 56, 68, 34);
  const lock = scene.add.graphics({ x: -GAP / 2 - 6, y: 0 });
  drawLockIcon(lock, SIZE, COLOUR.ink);
  const play = scene.add.graphics({ x: GAP / 2 + 10, y: 0 });
  drawPlayIcon(play, PLAY_RADIUS, COLOUR.mintGreen);
  box.add([back, lock, play]);
  scene.tweens.add({
    targets: box,
    y: y - RISE,
    alpha: 0,
    delay: SHOW_MS * 0.5,
    duration: SHOW_MS * 0.5,
    ease: 'Quad.In',
    onComplete: () => box.destroy(),
  });
}
