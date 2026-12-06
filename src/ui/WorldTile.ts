/**
 * One world as a big picture tile in the Worlds grid, drawn around (0, 0) for
 * `SwipeGrid` (nothing in it is interactive). The world's small picture sits
 * inside an Ink rounded frame, a dark band along the bottom carries its name
 * and its stars, a locked world is dimmed with a padlock badge, a finished one
 * wears a gold star badge, and the selected one a Mint Green outline and tick.
 */

import type Phaser from 'phaser';

import { standInTileFill, worldThumbKey } from '../entities/world/worldBackgrounds';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { drawLockIcon, drawStarIcon } from './icons';
import { fitWidth } from './RewardParts';
import { buildTileBadge } from './venueTileBadge';

export interface WorldTileConfig {
  readonly width: number;
  readonly height: number;
  readonly worldId: string;
  readonly name: string;
  /** Stars held, and the most there are (24). */
  readonly earned: number;
  readonly total: number;
  readonly open: boolean;
  /** Stars still needed to open it, when locked. */
  readonly toGo: number;
  readonly selected: boolean;
}

const CORNER = 24;
const FRAME_INSET = 8;
const BAND_HEIGHT = 76;
const BAND_ALPHA = 0.82;
const LOCKED_TINT = 0x6a6a72;
const FALLBACK_FILL = 0x8a8a9a;
const SELECT_PX = 8;
const NAME_PAD = 16;
const NAME_Y = 22;
const STARS_Y = 22;
const STAR_RADIUS = 11;
const STAR_OUTLINE_PX = 2;
const STAR_TEXT_GAP = 8;
const BADGE_INSET = 34;
const BADGE_RADIUS = 24;
const BADGE_OUTLINE_PX = 4;
const BADGE_ICON = 28;
const TICK_BADGE_SCALE = 1.9;
const LOCK_BADGE_FILL = 0x6b6f8c;
const STAR_BADGE_ICON = 14;

/** Builds the tile; the caller places it. */
export function createWorldTile(
  scene: Phaser.Scene,
  config: WorldTileConfig,
): Phaser.GameObjects.Container {
  const { width, height } = config;
  const left = -width / 2;
  const top = -height / 2;
  const parts: Phaser.GameObjects.GameObject[] = [];

  const frame = scene.add.graphics();
  frame.fillStyle(COLOUR.ink, 1);
  frame.fillRoundedRect(left, top, width, height, CORNER);
  parts.push(frame);
  parts.push(buildPicture(scene, config));

  const band = scene.add.graphics();
  band.fillStyle(COLOUR.ink, BAND_ALPHA);
  band.fillRoundedRect(
    left + FRAME_INSET,
    top + height - BAND_HEIGHT - FRAME_INSET,
    width - FRAME_INSET * 2,
    BAND_HEIGHT,
    {
      tl: 0,
      tr: 0,
      bl: CORNER - FRAME_INSET,
      br: CORNER - FRAME_INSET,
    },
  );
  parts.push(band);

  const bandTop = top + height - BAND_HEIGHT - FRAME_INSET;
  const name = scene.add
    .text(0, bandTop + NAME_Y, config.name, textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0.5);
  fitWidth(name, width - FRAME_INSET * 2 - NAME_PAD * 2);
  parts.push(name);
  const label = config.open ? `${config.earned} / ${config.total}` : `${config.toGo} more`;
  parts.push(...buildStarsRow(scene, label, bandTop + BAND_HEIGHT - STARS_Y));

  const done = config.open && config.earned >= config.total;
  const badgeX = width / 2 - BADGE_INSET;
  const badgeY = top + BADGE_INSET;
  if (config.selected) {
    const tick = buildTileBadge(scene, 'tick', badgeX, badgeY);
    tick.setScale(TICK_BADGE_SCALE);
    parts.push(tick);
  } else if (!config.open) {
    parts.push(buildLockBadge(scene, badgeX, badgeY));
  } else if (done) {
    parts.push(buildStarBadge(scene, badgeX, badgeY));
  }

  if (config.selected) {
    const ring = scene.add.graphics();
    ring.lineStyle(SELECT_PX, COLOUR.mintGreen, 1);
    ring.strokeRoundedRect(
      left + SELECT_PX / 2,
      top + SELECT_PX / 2,
      width - SELECT_PX,
      height - SELECT_PX,
      CORNER - SELECT_PX / 2,
    );
    // The ring is under the badge so the tick stays whole.
    parts.splice(parts.length - 1, 0, ring);
  }
  return scene.add.container(0, 0, parts);
}

/** The world's small picture covering the inset frame (cropped, not squashed), or a flat swatch. */
function buildPicture(scene: Phaser.Scene, config: WorldTileConfig): Phaser.GameObjects.GameObject {
  const innerW = config.width - FRAME_INSET * 2;
  const innerH = config.height - FRAME_INSET * 2;
  const key = worldThumbKey(scene, config.worldId);
  if (!key) {
    const swatch = scene.add.graphics();
    swatch.fillStyle(
      config.open ? (standInTileFill(config.worldId) ?? FALLBACK_FILL) : FALLBACK_FILL,
      1,
    );
    swatch.fillRoundedRect(-innerW / 2, -innerH / 2, innerW, innerH, CORNER - FRAME_INSET);
    return swatch;
  }
  const image = scene.add.image(0, 0, key);
  const cover = Math.max(innerW / image.width, innerH / image.height);
  image.setScale(cover);
  const cropW = innerW / cover;
  const cropH = innerH / cover;
  image.setCrop((image.width - cropW) / 2, (image.height - cropH) / 2, cropW, cropH);
  if (!config.open) image.setTint(LOCKED_TINT);
  return image;
}

/** The star icon and a count, centred as a pair. */
function buildStarsRow(
  scene: Phaser.Scene,
  label: string,
  y: number,
): Phaser.GameObjects.GameObject[] {
  const text = scene.add
    .text(0, y, label, textStyle('menuBody', COLOUR_HEX.cloud, COLOUR_HEX.ink))
    .setOrigin(0, 0.5);
  const iconWidth = (STAR_RADIUS + STAR_OUTLINE_PX) * 2;
  const start = -(iconWidth + STAR_TEXT_GAP + text.width) / 2;
  const icon = scene.add.graphics({ x: start + iconWidth / 2, y });
  drawStarIcon(icon, STAR_RADIUS + STAR_OUTLINE_PX, COLOUR.ink);
  drawStarIcon(icon, STAR_RADIUS, COLOUR.sunnyGold);
  text.setX(start + iconWidth + STAR_TEXT_GAP);
  return [icon, text];
}

function buildLockBadge(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y });
  g.fillStyle(LOCK_BADGE_FILL, 1);
  g.fillCircle(0, 0, BADGE_RADIUS);
  g.lineStyle(BADGE_OUTLINE_PX, COLOUR.ink, 1);
  g.strokeCircle(0, 0, BADGE_RADIUS);
  drawLockIcon(g, BADGE_ICON, COLOUR.cloud);
  return g;
}

function buildStarBadge(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y });
  g.fillStyle(COLOUR.sunnyGold, 1);
  g.fillCircle(0, 0, BADGE_RADIUS);
  g.lineStyle(BADGE_OUTLINE_PX, COLOUR.ink, 1);
  g.strokeCircle(0, 0, BADGE_RADIUS);
  drawStarIcon(g, STAR_BADGE_ICON, COLOUR.ink);
  return g;
}
