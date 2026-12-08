/**
 * A choice card: one big tap target that says what is chosen (GRANNY, GUN, WORLD). A pink ribbon
 * on its top edge carries the word, a picture fills the middle, a name sits under it (and an
 * optional second line), and a gold dot or a NEW pill can sit on its top-right corner. The whole
 * card presses down like a button.
 */

import type Phaser from 'phaser';

import { CARD_HEIGHT, CARD_WIDTH } from '../scenes/home/homeLayout';
import { COLOUR, COLOUR_HEX, shade } from '../utils/colour';
import { pillRadius } from '../utils/math';
import { textStyle } from '../utils/typography';
import { attachPress } from './Button';
import { drawCoinIcon, drawStarIcon } from './icons';
import { createPanel } from './Panel';
import { fitWidth } from './RewardParts';

/** The picture's slot: centred on this x, this far above the card's centre, and this big. */
export const CARD_PICTURE_WIDTH = 184;
export const CARD_PICTURE_HEIGHT = 160;
const PICTURE_CENTRE_Y = -25;
const NAME_FONT_PX = 26;
const NAME_MAX_WIDTH = 196;
const NAME_Y = 93;
const NAME_Y_TWO_LINES = 56;
const SECOND_Y = 91;
const SECOND_FONT_PX = 26;
const STAR_RADIUS = 13;
const STAR_OUTLINE_PX = 3;
const STAR_GAP = 8;
const PRESS_DROP = 4;
const BADGE_X = 92;
const BADGE_Y = -128;
const DOT_RADIUS = 17;
const BADGE_OUTLINE_PX = 4;
const NEW_HEIGHT = 34;
const NEW_PADDING = 24;
const NEW_X_PULL = 14;
/** The NEW sticker sits over the card's top corner, clear of the word on the ribbon, at a jaunty tilt. */
const NEW_Y = -164;
const NEW_TILT_DEG = 8;
/** The progress bar: a track with a gold fill, and a small coin or star at its head. */
const BAR_Y = 120;
const BAR_WIDTH = 150;
const BAR_HEIGHT = 14;
const BAR_SHIFT_X = 12;
const BAR_ICON_RADIUS = 11;
const BAR_ICON_GAP = 8;
const BAR_TRACK = shade(COLOUR.cloud, 0.78);
const BAR_OUTLINE_PX = 3;
const PROGRESS_LIFT = 12;

export type CardBadge = 'dot' | 'new';

export interface CardSecondLine {
  readonly label: string;
  /** When given, a gold star and this number follow the label. */
  readonly stars?: number;
}

/** A bar along the card's bottom: how close the next thing is (the next blaster in coins, the next world in stars). */
export interface CardProgress {
  /** 0 to 1. */
  readonly share: number;
  readonly icon: 'coin' | 'star';
}

export interface ChoiceCardConfig {
  readonly x: number;
  readonly y: number;
  /** The ribbon's word. */
  readonly title: string;
  readonly name: string;
  readonly second?: CardSecondLine | undefined;
  readonly badge?: CardBadge | undefined;
  readonly progress?: CardProgress | undefined;
  readonly onClick: () => void;
}

export interface ChoiceCard {
  readonly container: Phaser.GameObjects.Container;
  /** An empty container centred where the picture goes (0, 0 is the middle of the picture area). */
  readonly slot: Phaser.GameObjects.Container;
}

/** Builds a choice card centred on (x, y); the caller puts its picture in `slot`. */
export function createChoiceCard(scene: Phaser.Scene, config: ChoiceCardConfig): ChoiceCard {
  const panel = createPanel(scene, {
    x: 0,
    y: 0,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    ...(config.title ? { ribbon: config.title } : {}),
  });
  // With a progress bar along the bottom, the words sit a little higher to make room for it.
  const lift = config.progress ? PROGRESS_LIFT : 0;
  const slot = scene.add.container(0, PICTURE_CENTRE_Y - lift / 2);
  const parts: Phaser.GameObjects.GameObject[] = [...panel, slot];
  const name = scene.add
    .text(
      0,
      (config.second ? NAME_Y_TWO_LINES : NAME_Y) - lift,
      config.name,
      textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.ink),
    )
    .setFontSize(NAME_FONT_PX)
    .setFontStyle('700')
    .setOrigin(0.5);
  fitWidth(name, NAME_MAX_WIDTH);
  parts.push(name);
  if (config.second) parts.push(...secondLine(scene, config.second, SECOND_Y - lift));
  if (config.progress) parts.push(...progressBar(scene, config.progress));
  if (config.badge === 'dot') parts.push(dotBadge(scene));
  if (config.badge === 'new') parts.push(newBadge(scene));

  const container = scene.add.container(config.x, config.y, parts);
  container.setSize(CARD_WIDTH, CARD_HEIGHT);
  attachPress(
    scene,
    container,
    { onClick: config.onClick },
    CARD_WIDTH,
    CARD_HEIGHT,
    0,
    (pressed) => container.setY(config.y + (pressed ? PRESS_DROP : 0)),
  );
  return { container, slot };
}

/** "Gig 3", then a star and a number, centred as one row. */
function secondLine(
  scene: Phaser.Scene,
  line: CardSecondLine,
  y: number,
): Phaser.GameObjects.GameObject[] {
  const style = textStyle('bodyL', COLOUR_HEX.softSlate, COLOUR_HEX.softSlate);
  const label = scene.add
    .text(0, y, line.label, style)
    .setFontSize(SECOND_FONT_PX)
    .setFontStyle('700')
    .setOrigin(0, 0.5);
  if (line.stars === undefined) return [label.setOrigin(0.5)];
  const count = scene.add
    .text(0, y, String(line.stars), style)
    .setFontSize(SECOND_FONT_PX)
    .setFontStyle('700')
    .setOrigin(0, 0.5);
  const iconWidth = STAR_RADIUS * 2;
  const total = label.width + STAR_GAP + iconWidth + STAR_GAP + count.width;
  const left = -total / 2;
  label.setX(left);
  const star = scene.add.graphics({ x: left + label.width + STAR_GAP + STAR_RADIUS, y: y });
  drawStarIcon(star, STAR_RADIUS + STAR_OUTLINE_PX, COLOUR.ink);
  drawStarIcon(star, STAR_RADIUS, COLOUR.sunnyGold);
  count.setX(left + label.width + STAR_GAP + iconWidth + STAR_GAP);
  return [label, star, count];
}

function dotBadge(scene: Phaser.Scene): Phaser.GameObjects.GameObject {
  return scene.add
    .circle(BADGE_X, BADGE_Y, DOT_RADIUS, COLOUR.sunnyGold)
    .setStrokeStyle(BADGE_OUTLINE_PX, COLOUR.ink);
}

function newBadge(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const label = scene.add
    .text(0, 0, 'NEW', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.ink))
    .setFontStyle('700')
    .setOrigin(0.5);
  const width = label.width + NEW_PADDING;
  const bg = scene.add.graphics();
  const radius = pillRadius(width, NEW_HEIGHT);
  bg.fillStyle(COLOUR.sunnyGold, 1);
  bg.fillRoundedRect(-width / 2, -NEW_HEIGHT / 2, width, NEW_HEIGHT, radius);
  bg.lineStyle(BADGE_OUTLINE_PX, COLOUR.ink, 1);
  bg.strokeRoundedRect(-width / 2, -NEW_HEIGHT / 2, width, NEW_HEIGHT, radius);
  return scene.add.container(BADGE_X - NEW_X_PULL, NEW_Y, [bg, label]).setAngle(NEW_TILT_DEG);
}

/** A small coin or star, then a track filled in gold up to `share`. */
function progressBar(scene: Phaser.Scene, progress: CardProgress): Phaser.GameObjects.GameObject[] {
  const share = Math.min(1, Math.max(0, progress.share));
  const left = -BAR_WIDTH / 2 + BAR_SHIFT_X;
  const top = BAR_Y - BAR_HEIGHT / 2;
  const g = scene.add.graphics();
  g.fillStyle(BAR_TRACK, 1);
  g.fillRoundedRect(left, top, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);
  const filled = Math.max(BAR_HEIGHT, BAR_WIDTH * share);
  if (share > 0) {
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(left, top, filled, BAR_HEIGHT, BAR_HEIGHT / 2);
  }
  g.lineStyle(BAR_OUTLINE_PX, COLOUR.ink, 1);
  g.strokeRoundedRect(left, top, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2);
  const icon = scene.add.graphics({ x: left - BAR_ICON_GAP - BAR_ICON_RADIUS, y: BAR_Y });
  if (progress.icon === 'coin') {
    drawCoinIcon(icon, BAR_ICON_RADIUS + 2, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(icon, BAR_ICON_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, 0.8));
  } else {
    drawStarIcon(icon, BAR_ICON_RADIUS + STAR_OUTLINE_PX, COLOUR.ink);
    drawStarIcon(icon, BAR_ICON_RADIUS, COLOUR.sunnyGold);
  }
  return [g, icon];
}
