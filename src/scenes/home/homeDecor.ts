/**
 * Home's set dressing: the wordmark across the top, Granny bobbing on the
 * left (a tap on her opens the granny picker; a NEW badge when one has just
 * joined) and the tag under her naming her talent and who joins next. Split
 * out of HomeScene, which is about the buttons.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { GAME_WIDTH } from '../../config';
import { GRANNY_LADDER_DEFS } from '../../entities/granny/granny.data';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { pillRadius } from '../../utils/math';
import { EASE } from '../../utils/tween';
import { textStyle } from '../../utils/typography';
import type { Spot } from './homeLayout';

const TITLE_Y = 50;
const TITLE_HEIGHT = 88;

const GRANNY_BOB_PX = 10;
const GRANNY_BOB_MS = 900;

/** The talent tag: a Cloud pill under Granny's feet, between "ALL GIGS" on the left and the gig card on the right. */
const TAG_MAX_WIDTH = 400;
const TAG_HEIGHT = 30;
const TAG_PADDING = 24;
const TAG_OUTLINE_PX = 3;
/** With the "who joins next" line under the talent: a taller tag, its two lines this far either side of centre. */
const TAG_HEIGHT_TWO_LINES = 52;
const TAG_LINE_OFFSET = 11;
const TAG_NEXT_SCALE = 0.86;
const TAG_MAX_RADIUS = 18;

/** The NEW badge by Granny's shoulder after a granny has joined, until the picker has been opened. */
const NEW_BADGE_HEIGHT = 40;
const NEW_BADGE_PADDING = 32;
const NEW_BADGE_PULSE = 1.12;

/** The wordmark, or the title in plain type when the picture is missing. */
export function buildTitle(
  scene: Phaser.Scene,
  at: Spot = { x: GAME_WIDTH / 2, y: TITLE_Y },
): void {
  if (!scene.textures.exists(SPRITE_KEYS.titleWordmark)) {
    scene.add
      .text(
        at.x,
        at.y,
        "GRANNY'S SPIN SPLASH",
        textStyle('displayL', COLOUR_HEX.grannyPink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    return;
  }
  const wordmark = scene.add.image(at.x, at.y, SPRITE_KEYS.titleWordmark);
  wordmark.setScale(TITLE_HEIGHT / wordmark.height);
}

/** What Home's Granny needs beyond her picture. */
export interface HomeGrannyConfig {
  readonly grannyId: string;
  /** A tap on her (or on the tag under her) opens the picker. */
  readonly onTap: () => void;
  /** A granny has joined and has not been looked at yet: she wears a NEW badge. */
  readonly news: boolean;
  /** "Nana Joy joins at 40 stars (you have 31)", or null once they all have. */
  readonly nextLine: string | null;
  /** Where she stands and how tall, where her NEW badge sits, and where the tag under her goes (homeLayout.ts). */
  readonly at: Spot & { readonly height: number };
  readonly badgeY: number;
  readonly tagAt: Spot;
}

/** The chosen granny's front pose, gently bobbing; a tap on her opens the picker. */
export function buildGranny(scene: Phaser.Scene, config: HomeGrannyConfig): void {
  const key = SPRITE_KEYS.grannyPose(config.grannyId, 'front');
  if (!scene.textures.exists(key)) return;
  const { x, y, height } = config.at;
  const granny = scene.add.image(x, y, key);
  granny.setScale(height / granny.height);
  scene.tweens.add({
    targets: granny,
    y: y - GRANNY_BOB_PX,
    duration: GRANNY_BOB_MS,
    ease: EASE.standardOut,
    yoyo: true,
    repeat: -1,
  });
  const zone = scene.add
    .zone(x, y, granny.displayWidth, height)
    .setInteractive({ useHandCursor: true });
  zone.on('pointerup', config.onTap);
  if (config.news) buildNewBadge(scene, x + granny.displayWidth * 0.38, config.badgeY);
}

/** The gold NEW badge by Granny's shoulder, breathing so it is noticed. */
function buildNewBadge(scene: Phaser.Scene, x: number, y: number): void {
  const label = scene.add
    .text(0, 0, 'NEW', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.ink))
    .setOrigin(0.5);
  const width = label.width + NEW_BADGE_PADDING;
  const bg = scene.add.graphics();
  bg.fillStyle(COLOUR.sunnyGold, 1);
  bg.fillRoundedRect(
    -width / 2,
    -NEW_BADGE_HEIGHT / 2,
    width,
    NEW_BADGE_HEIGHT,
    NEW_BADGE_HEIGHT / 2,
  );
  bg.lineStyle(TAG_OUTLINE_PX, COLOUR.ink, 1);
  bg.strokeRoundedRect(
    -width / 2,
    -NEW_BADGE_HEIGHT / 2,
    width,
    NEW_BADGE_HEIGHT,
    NEW_BADGE_HEIGHT / 2,
  );
  const badge = scene.add.container(x, y, [bg, label]);
  scene.tweens.add({
    targets: badge,
    scale: NEW_BADGE_PULSE,
    duration: GRANNY_BOB_MS / 2,
    ease: EASE.standardOut,
    yoyo: true,
    repeat: -1,
  });
}

/**
 * The tag under the chosen granny: "Steady hands: Instruments hold full speed 20% longer", and under
 * it, smaller, who joins next and at how many stars. A tap on it opens the picker too.
 */
export function buildTalentTag(scene: Phaser.Scene, config: HomeGrannyConfig): void {
  const { x: tagX, y: tagY } = config.tagAt;
  const talent = GRANNY_LADDER_DEFS.find((g) => g.id === config.grannyId)?.talent;
  if (!talent) return;
  const maxText = TAG_MAX_WIDTH - TAG_PADDING;
  const two = config.nextLine !== null;
  const height = two ? TAG_HEIGHT_TWO_LINES : TAG_HEIGHT;
  const label = scene.add
    .text(
      tagX,
      two ? tagY - TAG_LINE_OFFSET : tagY,
      `${talent.name}: ${talent.line}`,
      textStyle('bodyM', COLOUR_HEX.ink, COLOUR_HEX.cloud),
    )
    .setOrigin(0.5);
  if (label.width > maxText) label.setScale(maxText / label.width);
  let width = label.width * label.scaleX + TAG_PADDING;
  let next: Phaser.GameObjects.Text | null = null;
  if (config.nextLine !== null) {
    next = scene.add
      .text(
        tagX,
        tagY + TAG_LINE_OFFSET,
        config.nextLine,
        textStyle('bodyM', COLOUR_HEX.softSlate, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5)
      .setScale(TAG_NEXT_SCALE);
    if (next.width * TAG_NEXT_SCALE > maxText) next.setScale(maxText / next.width);
    width = Math.max(width, next.width * next.scaleX + TAG_PADDING);
  }
  const bg = scene.add.graphics();
  const radius = Math.min(pillRadius(width, height), TAG_MAX_RADIUS);
  bg.fillStyle(COLOUR.cloud, 0.96);
  bg.fillRoundedRect(tagX - width / 2, tagY - height / 2, width, height, radius);
  bg.lineStyle(TAG_OUTLINE_PX, COLOUR.ink, 1);
  bg.strokeRoundedRect(tagX - width / 2, tagY - height / 2, width, height, radius);
  scene.children.bringToTop(label);
  if (next) scene.children.bringToTop(next);
  const zone = scene.add.zone(tagX, tagY, width, height).setInteractive({ useHandCursor: true });
  zone.on('pointerup', config.onTap);
}

/** The gold "something to buy" dot on the SHOP button's top-right corner. */
const SHOP_DOT_RADIUS = 10;
const SHOP_DOT_INSET = 4;
const SHOP_DOT_OUTLINE = 3;
const SHOP_DOT_DEPTH = 10;

/** A gold dot on the SHOP button's corner: something in there can be bought now. */
export function buildShopDot(scene: Phaser.Scene, shopButton: Phaser.GameObjects.Container): void {
  const edge = shopButton.getBounds();
  scene.add
    .circle(
      edge.right - SHOP_DOT_INSET,
      edge.top + SHOP_DOT_INSET,
      SHOP_DOT_RADIUS,
      COLOUR.sunnyGold,
    )
    .setStrokeStyle(SHOP_DOT_OUTLINE, COLOUR.ink)
    .setDepth(SHOP_DOT_DEPTH);
}
