/**
 * A choice card: one big tap target that says what is chosen (GRANNY, GUN, WORLD). A pink ribbon
 * on its top edge carries the word, a picture fills the middle, a name sits under it (and an
 * optional second line), and a gold dot or a NEW pill can sit on its top-right corner. The whole
 * card presses down like a button.
 */

import type Phaser from 'phaser';

import { CARD_HEIGHT, CARD_WIDTH } from '../scenes/home/homeLayout';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { pillRadius } from '../utils/math';
import { textStyle } from '../utils/typography';
import { attachPress } from './Button';
import { drawStarIcon } from './icons';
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

export type CardBadge = 'dot' | 'new';

export interface CardSecondLine {
  readonly label: string;
  /** When given, a gold star and this number follow the label. */
  readonly stars?: number;
}

export interface ChoiceCardConfig {
  readonly x: number;
  readonly y: number;
  /** The ribbon's word. */
  readonly title: string;
  readonly name: string;
  readonly second?: CardSecondLine;
  readonly badge?: CardBadge | undefined;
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
    ribbon: config.title,
  });
  const slot = scene.add.container(0, PICTURE_CENTRE_Y);
  const parts: Phaser.GameObjects.GameObject[] = [...panel, slot];
  const name = scene.add
    .text(
      0,
      config.second ? NAME_Y_TWO_LINES : NAME_Y,
      config.name,
      textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.ink),
    )
    .setFontSize(NAME_FONT_PX)
    .setFontStyle('700')
    .setOrigin(0.5);
  fitWidth(name, NAME_MAX_WIDTH);
  parts.push(name);
  if (config.second) parts.push(...secondLine(scene, config.second));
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
function secondLine(scene: Phaser.Scene, line: CardSecondLine): Phaser.GameObjects.GameObject[] {
  const style = textStyle('bodyL', COLOUR_HEX.softSlate, COLOUR_HEX.softSlate);
  const label = scene.add
    .text(0, SECOND_Y, line.label, style)
    .setFontSize(SECOND_FONT_PX)
    .setFontStyle('700')
    .setOrigin(0, 0.5);
  if (line.stars === undefined) return [label.setOrigin(0.5)];
  const count = scene.add
    .text(0, SECOND_Y, String(line.stars), style)
    .setFontSize(SECOND_FONT_PX)
    .setFontStyle('700')
    .setOrigin(0, 0.5);
  const iconWidth = STAR_RADIUS * 2;
  const total = label.width + STAR_GAP + iconWidth + STAR_GAP + count.width;
  const left = -total / 2;
  label.setX(left);
  const star = scene.add.graphics({ x: left + label.width + STAR_GAP + STAR_RADIUS, y: SECOND_Y });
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
