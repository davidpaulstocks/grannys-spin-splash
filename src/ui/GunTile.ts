/**
 * One big gun tile for the Guns screen's swipeable grid, drawn around (0, 0) and never
 * interactive (the grid owns the taps): a rarity-framed card, the gun's picture, and one line
 * under it, the POWER for an owned gun or the price for one not owned. The equipped gun has a thick
 * Mint Green frame and a tick, the next gun to save for a NEXT tag, an upgraded one its level, and a
 * gun still a mystery a dark shape with a padlock.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import type { GunRarity } from '../entities/gun/gun.types';
import { COLOUR, COLOUR_HEX, shade } from '../utils/colour';
import { formatCount } from '../utils/formatCount';
import { pillRadius } from '../utils/math';
import { textStyle } from '../utils/typography';
import { rarityColour } from './gunRarity';
import { drawBoltIcon, drawCoinIcon, drawLockIcon } from './icons';
import { fitWidth } from './RewardParts';

export interface GunTileItem {
  readonly id: string;
  readonly owned: boolean;
  readonly equipped: boolean;
  /** 1 to 5; shown for owned guns. */
  readonly level: number;
  readonly price: number;
  /** The next gun to save for. */
  readonly isNext: boolean;
  readonly rarity: GunRarity;
  /** "POWER 550" at the gun's level. */
  readonly power: string;
  /** Not owned and not affordable yet: it wears a padlock. Every blaster is shown in full, so the whole gallery can be wanted. */
  readonly locked: boolean;
}

const RADIUS = 24;
const OUTLINE_PX = 4;
const EQUIPPED_OUTLINE_PX = 8;
const SIDE_PADDING = 36;
const IMAGE_CENTRE = -0.1;
const IMAGE_HEIGHT_FRACTION = 0.48;
const MAX_UPSCALE = 1.5;
const LINE_Y_FRACTION = 0.3;
const LINE_PADDING = 16;
const COIN_RADIUS = 13;
const COIN_OUTLINE_PX = 3;
const COIN_GAP = 8;
const LOCKED_FILL = shade(COLOUR.cloud, 0.8);
const BADGE_RADIUS = 22;
const BADGE_INSET = 14;
const TICK_PX = 5;
const TAG_WIDTH = 76;
const TAG_HEIGHT = 30;
const TAG_INSET = 12;
const TAG_OUTLINE_PX = 3;
const LOCK_SIZE = 28;
const LOCK_INSET = 32;

/** A small rounded tag at the tile's top-left corner holding `label`. */
function addCornerTag(
  scene: Phaser.Scene,
  parts: Phaser.GameObjects.GameObject[],
  width: number,
  height: number,
  label: string,
  fill: number,
): void {
  const cx = -width / 2 + TAG_INSET + TAG_WIDTH / 2;
  const cy = -height / 2 + TAG_INSET + TAG_HEIGHT / 2;
  const radius = pillRadius(TAG_WIDTH, TAG_HEIGHT);
  const tag = scene.add.graphics({ x: cx, y: cy });
  tag.fillStyle(fill, 1);
  tag.fillRoundedRect(-TAG_WIDTH / 2, -TAG_HEIGHT / 2, TAG_WIDTH, TAG_HEIGHT, radius);
  tag.lineStyle(TAG_OUTLINE_PX, COLOUR.ink, 1);
  tag.strokeRoundedRect(-TAG_WIDTH / 2, -TAG_HEIGHT / 2, TAG_WIDTH, TAG_HEIGHT, radius);
  const text = scene.add
    .text(cx, cy, label, textStyle('bodyM', COLOUR_HEX.ink, COLOUR_HEX.ink))
    .setOrigin(0.5);
  fitWidth(text, TAG_WIDTH - TAG_INSET);
  parts.push(tag, text);
}

/** The round Mint Green tick badge for the equipped gun, at the top-right corner. */
function addTickBadge(
  scene: Phaser.Scene,
  parts: Phaser.GameObjects.GameObject[],
  width: number,
  height: number,
): void {
  const badge = scene.add.graphics({
    x: width / 2 - BADGE_RADIUS - BADGE_INSET,
    y: -height / 2 + BADGE_RADIUS + BADGE_INSET,
  });
  badge.fillStyle(COLOUR.mintGreen, 1);
  badge.fillCircle(0, 0, BADGE_RADIUS);
  badge.lineStyle(OUTLINE_PX, COLOUR.ink, 1);
  badge.strokeCircle(0, 0, BADGE_RADIUS);
  const u = BADGE_RADIUS * 0.36;
  badge.lineStyle(TICK_PX, COLOUR.ink, 1);
  badge.beginPath();
  badge.moveTo(-u, 0);
  badge.lineTo(-u * 0.25, u * 0.75);
  badge.lineTo(u, -u * 0.7);
  badge.strokePath();
  parts.push(badge);
}

/** A tile's price is printed compactly past this many characters ("2.1M" rather than "2,100,000"), so it stays big enough to read. */
const TILE_PRICE_CHARS = 7;
/** The bolt's Ink outline is this much bigger than its gold. */
const BOLT_GROW = 5;

/** The line under the picture: a bolt and the power when owned, else a coin and the price. */
function addInfoLine(
  scene: Phaser.Scene,
  parts: Phaser.GameObjects.GameObject[],
  item: GunTileItem,
  width: number,
  height: number,
): void {
  const y = height * LINE_Y_FRACTION;
  const maxWidth = width - LINE_PADDING * 2;
  // A picture, then a number: a lightning bolt and its power when owned, a coin and its price when not.
  const words = item.owned ? item.power : formatCount(item.price, TILE_PRICE_CHARS);
  const price = scene.add
    .text(0, y, words, textStyle('buttonM', COLOUR_HEX.ink, COLOUR_HEX.cloud))
    .setOrigin(0, 0.5);
  const coinWidth = (COIN_RADIUS + COIN_OUTLINE_PX) * 2;
  const total = coinWidth + COIN_GAP + price.width;
  const scale = Math.min(1, maxWidth / total);
  const left = -(total * scale) / 2;
  const coin = scene.add.graphics({ x: left + (coinWidth / 2) * scale, y });
  if (item.owned) {
    drawBoltIcon(coin, coinWidth + BOLT_GROW, COLOUR.ink);
    drawBoltIcon(coin, coinWidth - COIN_OUTLINE_PX, COLOUR.sunnyGold);
  } else {
    drawCoinIcon(coin, COIN_RADIUS + COIN_OUTLINE_PX, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(coin, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, 0.72));
  }
  coin.setScale(scale);
  price.setScale(scale).setX(left + (coinWidth + COIN_GAP) * scale);
  parts.push(coin, price);
}

/** Draws gun `item` as a tile `width` x `height`, centred on (0, 0). */
export function drawGunTile(
  scene: Phaser.Scene,
  item: GunTileItem,
  width: number,
  height: number,
): Phaser.GameObjects.Container {
  const bg = scene.add.graphics();
  bg.fillStyle(item.owned ? COLOUR.cloud : LOCKED_FILL, 1);
  bg.fillRoundedRect(-width / 2, -height / 2, width, height, RADIUS);
  bg.lineStyle(
    item.equipped ? EQUIPPED_OUTLINE_PX : OUTLINE_PX,
    item.equipped ? COLOUR.mintGreen : rarityColour(item.rarity),
    1,
  );
  bg.strokeRoundedRect(-width / 2, -height / 2, width, height, RADIUS);
  const parts: Phaser.GameObjects.GameObject[] = [bg];

  const key = SPRITE_KEYS.gun(item.id);
  if (scene.textures.exists(key)) {
    const image = scene.add.image(0, height * IMAGE_CENTRE, key);
    const fit = Math.min(
      (width - SIDE_PADDING) / image.width,
      (height * IMAGE_HEIGHT_FRACTION) / image.height,
    );
    image.setScale(Math.min(fit, MAX_UPSCALE));
    parts.push(image);
  }
  addInfoLine(scene, parts, item, width, height);

  if (item.isNext) addCornerTag(scene, parts, width, height, 'NEXT', COLOUR.sunnyGold);

  if (item.equipped) addTickBadge(scene, parts, width, height);
  if (item.locked) {
    const lock = scene.add.graphics({
      x: width / 2 - LOCK_INSET,
      y: -height / 2 + LOCK_INSET,
    });
    drawLockIcon(lock, LOCK_SIZE, COLOUR.ink);
    parts.push(lock);
  }
  return scene.add.container(0, 0, parts);
}
