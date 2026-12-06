/** The small round badges and tags the Grannies picker wears: the tick, the padlock and NEW. */

import type Phaser from 'phaser';

import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { pillRadius } from '../utils/math';
import { textStyle } from '../utils/typography';
import { drawLockIcon } from './icons';

const BADGE_OUTLINE_PX = 4;
const TICK_PX = 6;
const LOCK_FILL = 0x6b6f8c;
const LOCK_ICON_SHARE = 0.46;
const NEW_HEIGHT = 30;
const NEW_PADDING = 24;
const NEW_OUTLINE_PX = 3;

/** A Mint Green disc with an Ink outline and a tick, centred on (x, y). */
export function addTickBadge(
  scene: Phaser.Scene,
  into: Phaser.GameObjects.Container,
  x: number,
  y: number,
  diameter: number,
): void {
  const r = diameter / 2;
  const g = scene.add.graphics({ x, y });
  g.fillStyle(COLOUR.mintGreen, 1);
  g.fillCircle(0, 0, r);
  g.lineStyle(BADGE_OUTLINE_PX, COLOUR.ink, 1);
  g.strokeCircle(0, 0, r);
  g.lineStyle(TICK_PX, COLOUR.ink, 1);
  g.beginPath();
  g.moveTo(-r * 0.42, 0);
  g.lineTo(-r * 0.1, r * 0.32);
  g.lineTo(r * 0.46, -r * 0.34);
  g.strokePath();
  into.add(g);
}

/** A slate disc with an Ink outline and a padlock, centred on (x, y). */
export function addLockBadge(
  scene: Phaser.Scene,
  into: Phaser.GameObjects.Container,
  x: number,
  y: number,
  diameter: number,
): void {
  const r = diameter / 2;
  const g = scene.add.graphics({ x, y });
  g.fillStyle(LOCK_FILL, 1);
  g.fillCircle(0, 0, r);
  g.lineStyle(BADGE_OUTLINE_PX, COLOUR.ink, 1);
  g.strokeCircle(0, 0, r);
  into.add(g);
  const icon = scene.add.graphics({ x, y });
  drawLockIcon(icon, diameter * LOCK_ICON_SHARE, COLOUR.cloud);
  into.add(icon);
}

/** The NEW tag, a Granny Pink pill with a word on it, centred on (x, y). */
export function addNewTag(
  scene: Phaser.Scene,
  into: Phaser.GameObjects.Container,
  x: number,
  y: number,
): void {
  const label = scene.add
    .text(x, y, 'NEW', textStyle('bodyM', COLOUR_HEX.ink, COLOUR_HEX.ink))
    .setOrigin(0.5);
  const width = label.width + NEW_PADDING;
  const bg = scene.add.graphics();
  const radius = pillRadius(width, NEW_HEIGHT);
  bg.fillStyle(COLOUR.grannyPink, 1);
  bg.fillRoundedRect(x - width / 2, y - NEW_HEIGHT / 2, width, NEW_HEIGHT, radius);
  bg.lineStyle(NEW_OUTLINE_PX, COLOUR.ink, 1);
  bg.strokeRoundedRect(x - width / 2, y - NEW_HEIGHT / 2, width, NEW_HEIGHT, radius);
  into.add([bg, label]);
}
