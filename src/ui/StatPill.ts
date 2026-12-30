/**
 * A small readout pill — an icon and a number — for the two things a player
 * owns: coins (spent in the shop) and stars (the rating that opens venues).
 * One component so they always look like a pair and never like two widgets.
 */

import Phaser from 'phaser';

import { addGlass } from './glass/GlassPlate';
import { glassOn } from './glass/glassOn';
import { COLOUR, COLOUR_HEX, shade } from '../utils/colour';
import { pillRadius } from '../utils/math';
import { formatCount } from '../utils/formatCount';
import { textStyle } from '../utils/typography';
import { drawCoinIcon, drawStarIcon } from './icons';
import { setTextSafe } from '../utils/safeText';

export type StatKind = 'coins' | 'stars';

const PILL_WIDTH = 150;
const PILL_HEIGHT = 52;
const ICON_RADIUS = 15;
const ICON_OUTLINE_PX = 3;
const ICON_INSET = 28;
const TEXT_INSET = 52;

/** A number is printed compactly; a ready-made string ("17 / 24") as it is. */
function display(value: number | string): string {
  return typeof value === 'number' ? formatCount(value) : value;
}

export interface StatPill {
  readonly container: Phaser.GameObjects.Container;
  setValue(value: number | string): void;
}

/** Words on a dark glass pill: Cloud, a size up. */
export const onGlassText = (): Phaser.Types.GameObjects.Text.TextStyle =>
  textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.cloud);

/** A pill's body: dark glass, or Cloud with an Ink outline when glass is off. */
export function pillBody(
  scene: Phaser.Scene,
  width: number,
  height: number,
): Phaser.GameObjects.Image | Phaser.GameObjects.Graphics {
  const radius = pillRadius(width, height);
  if (glassOn()) return addGlass(scene, 0, 0, width, height, 'dark', radius);
  const bg = scene.add.graphics();
  bg.fillStyle(COLOUR.cloud, 0.96);
  bg.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
  bg.lineStyle(4, COLOUR.ink, 1);
  bg.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
  return bg;
}

/** Builds a pill centred on (x, y). `value` may be a string for "17 / 24"-style readouts. */
export function createStatPill(
  scene: Phaser.Scene,
  x: number,
  y: number,
  kind: StatKind,
  value: number | string,
  width = PILL_WIDTH,
): StatPill {
  const glass = glassOn();
  const bg = pillBody(scene, width, PILL_HEIGHT);

  const icon = scene.add.graphics({ x: -width / 2 + ICON_INSET, y: 0 });
  if (kind === 'coins') {
    drawCoinIcon(icon, ICON_RADIUS + ICON_OUTLINE_PX, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(icon, ICON_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, 0.72));
  } else {
    drawStarIcon(icon, ICON_RADIUS + ICON_OUTLINE_PX + 1, COLOUR.ink);
    drawStarIcon(icon, ICON_RADIUS, COLOUR.sunnyGold);
  }

  const text = scene.add
    .text(
      -width / 2 + TEXT_INSET,
      0,
      display(value),
      glass ? onGlassText() : textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud),
    )
    .setOrigin(0, 0.5);

  const container = scene.add.container(x, y, [bg, icon, text]);
  return { container, setValue: (next) => setTextSafe(text, display(next)) };
}
