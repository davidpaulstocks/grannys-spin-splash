/**
 * One granny's tile in the Grannies picker's swipe grid: her picture over her
 * name. The one in use has a thick Mint Green outline and a tick; one who has
 * not joined is a dark silhouette with a padlock and the stars she joins at;
 * one who has joined but not been seen yet wears NEW. Drawn around (0, 0), and
 * nothing in it is interactive (the grid takes the taps).
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import type { GrannyDef } from '../entities/granny/granny.types';
import { isGrannyJoined } from '../systems/GrannyJoining';
import type { SaveData } from '../types/save';
import { COLOUR, COLOUR_HEX, shade } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { addLockBadge, addNewTag, addTickBadge } from './grannyBadges';
import { drawStarIcon } from './icons';
import { fitWidth } from './RewardParts';

const TILE_RADIUS = 24;
const OUTLINE_PX = 4;
const IN_USE_OUTLINE_PX = 8;
const LOCKED_FILL = shade(COLOUR.cloud, 0.8);
const SILHOUETTE = 0x55576a;
const SILHOUETTE_ALPHA = 0.75;
const PAD = 14;
const BADGE_DIAMETER = 52;
const BADGE_INSET = 12;
/** Share of the tile's height the picture may take, and its bottom edge. */
/** Her picture stands on a line this far above the tile's bottom (clear of her name), and starts this far under its top. */
const PICTURE_FEET_FROM_BOTTOM = 88;
const PICTURE_TOP_PAD = 16;
const NAME_FROM_BOTTOM = 62;
const JOIN_FROM_BOTTOM = 28;
const STAR_RADIUS = 13;
const STAR_GAP = 8;
const NEW_FROM_TOP = 30;
const NEW_FROM_LEFT = 52;

export interface GrannyTileConfig {
  readonly granny: GrannyDef;
  /** The save as it was when the picker opened. */
  readonly save: SaveData;
  readonly width: number;
  readonly height: number;
}

/** Builds the tile as a container centred on (0, 0). */
export function drawGrannyTile(
  scene: Phaser.Scene,
  config: GrannyTileConfig,
): Phaser.GameObjects.Container {
  const { granny, save, width, height } = config;
  const joined = isGrannyJoined(save, granny);
  const inUse = save.selectedGrannyId === granny.id;
  const tile = scene.add.container(0, 0);
  const half = { w: width / 2, h: height / 2 };

  const bg = scene.add.graphics();
  bg.fillStyle(joined ? shade(COLOUR.cloud, 0.97) : LOCKED_FILL, 1);
  bg.fillRoundedRect(-half.w, -half.h, width, height, TILE_RADIUS);
  bg.lineStyle(
    inUse ? IN_USE_OUTLINE_PX : OUTLINE_PX,
    inUse ? COLOUR.mintGreen : COLOUR.grannyPink,
    1,
  );
  bg.strokeRoundedRect(-half.w, -half.h, width, height, TILE_RADIUS);
  tile.add(bg);

  const key = SPRITE_KEYS.grannyPose(granny.id, 'front');
  if (scene.textures.exists(key)) {
    const picture = scene.add.image(0, half.h - PICTURE_FEET_FROM_BOTTOM, key);
    picture.setOrigin(0.5, 1);
    picture.setScale(
      Math.min(
        (height - PICTURE_FEET_FROM_BOTTOM - PICTURE_TOP_PAD) / picture.height,
        (width - PAD * 2) / picture.width,
      ),
    );
    if (!joined) picture.setTintFill(SILHOUETTE).setAlpha(SILHOUETTE_ALPHA);
    tile.add(picture);
  }

  const name = scene.add
    .text(
      0,
      half.h - NAME_FROM_BOTTOM,
      granny.name,
      textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.ink),
    )
    .setOrigin(0.5);
  fitWidth(name, width - PAD * 2);
  tile.add(name);

  if (inUse) {
    addTickBadge(
      scene,
      tile,
      half.w - BADGE_INSET - BADGE_DIAMETER / 2,
      -half.h + BADGE_INSET + BADGE_DIAMETER / 2,
      BADGE_DIAMETER,
    );
  } else if (!joined) {
    addLockBadge(
      scene,
      tile,
      half.w - BADGE_INSET - BADGE_DIAMETER / 2,
      -half.h + BADGE_INSET + BADGE_DIAMETER / 2,
      BADGE_DIAMETER,
    );
    addJoinLine(scene, tile, granny.starsToJoin, half.h - JOIN_FROM_BOTTOM);
  } else if (granny.starsToJoin > 0 && !save.grannySeen.includes(granny.id)) {
    addNewTag(scene, tile, -half.w + NEW_FROM_LEFT, -half.h + NEW_FROM_TOP);
  }
  return tile;
}

/** A drawn star and the number of stars she joins at, centred on x = 0. */
function addJoinLine(
  scene: Phaser.Scene,
  into: Phaser.GameObjects.Container,
  stars: number,
  y: number,
): void {
  const label = scene.add
    .text(0, y, `${stars}`, textStyle('menuBody', COLOUR_HEX.softSlate, COLOUR_HEX.softSlate))
    .setOrigin(0, 0.5);
  const total = STAR_RADIUS * 2 + STAR_GAP + label.width;
  label.setX(-total / 2 + STAR_RADIUS * 2 + STAR_GAP);
  const star = scene.add.graphics({ x: -total / 2 + STAR_RADIUS, y });
  drawStarIcon(star, STAR_RADIUS + 2, COLOUR.ink);
  drawStarIcon(star, STAR_RADIUS, COLOUR.sunnyGold);
  into.add([star, label]);
}
