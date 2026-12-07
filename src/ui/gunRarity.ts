/**
 * How a gun's rarity and POWER number are shown: the rarity colours (common
 * Soft Slate, rare Water Blue, epic Granny Pink, legendary Sunny Gold, mythic
 * Heat Orange, then violet, indigo and crimson for fabled, cosmic and titan, and
 * Mint Green for the one ULTIMATE gun, the Macaron Blaster), the tag text, the POWER number at a level, and the small drawn pieces
 * the Shop, the rack and the reward cards share (a thin frame, a pill).
 */

import type Phaser from 'phaser';

import { GUN_LADDER_DEFS, MIN_GUN_LEVEL } from '../entities/gun/gun.data';
import type { GunRarity } from '../entities/gun/gun.types';
import { powerRatingAt } from '../entities/gun/gunLevels';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { formatCount } from '../utils/formatCount';
import { pillRadius } from '../utils/math';
import { textStyle } from '../utils/typography';
import { drawBoltIcon } from './icons';

/**
 * The three rarities above mythic (the themed blasters of the later worlds) need colours the
 * eight-colour palette does not have, or they could not be told from the six below them.
 */
const FABLED_VIOLET = 0x9b6be3;
const COSMIC_INDIGO = 0x4f5bd5;
const TITAN_CRIMSON = 0xe23b4e;
const HEX_DIGITS = 6;
const HEX_BASE = 16;

/** 0x9b6be3 as "#9B6BE3". */
function hexText(colour: number): string {
  return `#${colour.toString(HEX_BASE).padStart(HEX_DIGITS, '0').toUpperCase()}`;
}

const RARITY_COLOUR: Readonly<Record<GunRarity, number>> = {
  common: COLOUR.softSlate,
  rare: COLOUR.waterBlue,
  epic: COLOUR.grannyPink,
  legendary: COLOUR.sunnyGold,
  mythic: COLOUR.heatOrange,
  fabled: FABLED_VIOLET,
  cosmic: COSMIC_INDIGO,
  titan: TITAN_CRIMSON,
  ultimate: COLOUR.mintGreen,
};
const RARITY_HEX: Readonly<Record<GunRarity, string>> = {
  common: COLOUR_HEX.softSlate,
  rare: COLOUR_HEX.waterBlue,
  epic: COLOUR_HEX.grannyPink,
  legendary: COLOUR_HEX.sunnyGold,
  mythic: COLOUR_HEX.heatOrange,
  fabled: hexText(FABLED_VIOLET),
  cosmic: hexText(COSMIC_INDIGO),
  titan: hexText(TITAN_CRIMSON),
  ultimate: COLOUR_HEX.mintGreen,
};
const FRAME_PX = 3;
const FRAME_RADIUS = 14;
const PILL_HEIGHT = 20;
const PILL_PADDING = 14;
const PILL_OUTLINE_PX = 2;
/** The large pill, for a gun shown big (the Guns screen's hero). */
const LARGE_PILL_HEIGHT = 44;
const LARGE_PILL_PADDING = 36;
const LARGE_PILL_OUTLINE_PX = 4;
/** The lightning bolt that stands for the word POWER. */
const BOLT_SIZE = 26;
const BOLT_GAP = 8;
const BOLT_OUTLINE = 5;

/** The rarity's palette colour as a Phaser number. */
export function rarityColour(rarity: GunRarity): number {
  return RARITY_COLOUR[rarity];
}

/** The rarity's palette colour as a CSS string, for text. */
export function rarityHex(rarity: GunRarity): string {
  return RARITY_HEX[rarity];
}

/** "RARE", "EPIC", "LEGENDARY" (common guns have a tag too: "COMMON"). */
export function rarityLabel(rarity: GunRarity): string {
  return rarity.toUpperCase();
}

/** "POWER 550" for gun `id` at `level`; empty for an unknown gun. */
/** A blaster's power as a bare number, for beside a lightning bolt. */
export function powerNumber(id: string, level = MIN_GUN_LEVEL): string {
  return powerText(id, level).replace(/^\D+/, '');
}

export function powerText(id: string, level = MIN_GUN_LEVEL): string {
  const def = GUN_LADDER_DEFS.find((g) => g.id === id);
  return def ? `POWER ${formatCount(powerRatingAt(def, level))}` : '';
}

/** A thin rounded frame in the gun's rarity colour, centred on (x, y). */
export function addRarityFrame(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  rarity: GunRarity,
): Phaser.GameObjects.Graphics {
  const frame = scene.add.graphics({ x, y });
  frame.lineStyle(FRAME_PX, RARITY_COLOUR[rarity], 1);
  frame.strokeRoundedRect(-width / 2, -height / 2, width, height, FRAME_RADIUS);
  return frame;
}

/** A Cloud pill with a rarity-coloured rim and Ink text, centred on (x, y): "POWER 550". Small unless `large`. */
export function addPowerPill(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  rarity: GunRarity,
  large = false,
  bolt = false,
): Phaser.GameObjects.Container {
  const label = scene.add
    .text(0, 0, text, textStyle(large ? 'bodyL' : 'caption', COLOUR_HEX.ink, COLOUR_HEX.cloud))
    .setOrigin(0.5);
  const height = large ? LARGE_PILL_HEIGHT : PILL_HEIGHT;
  const boltSpace = bolt ? BOLT_SIZE + BOLT_GAP : 0;
  label.setX(boltSpace / 2);
  const width = label.width + boltSpace + (large ? LARGE_PILL_PADDING : PILL_PADDING);
  const bg = scene.add.graphics();
  bg.fillStyle(COLOUR.cloud, 1);
  bg.fillRoundedRect(-width / 2, -height / 2, width, height, pillRadius(width, height));
  bg.lineStyle(large ? LARGE_PILL_OUTLINE_PX : PILL_OUTLINE_PX, RARITY_COLOUR[rarity], 1);
  bg.strokeRoundedRect(-width / 2, -height / 2, width, height, pillRadius(width, height));
  const parts: Phaser.GameObjects.GameObject[] = [bg, label];
  if (bolt) {
    const icon = scene.add.graphics({ x: label.x - label.width / 2 - BOLT_GAP - BOLT_SIZE / 2 });
    drawBoltIcon(icon, BOLT_SIZE + BOLT_OUTLINE, COLOUR.ink);
    drawBoltIcon(icon, BOLT_SIZE - 2, COLOUR.sunnyGold);
    parts.push(icon);
  }
  return scene.add.container(x, y, parts);
}
