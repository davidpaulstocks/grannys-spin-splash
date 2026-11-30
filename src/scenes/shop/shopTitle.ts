/**
 * The Shop's backdrop and title: the illustrated wreath scaled to frame the
 * whole 1280x720 canvas behind everything, and the wordmark near the top.
 * Falls back to plain styled text when either picture failed to load. CLAUDE.md
 * §3 rule 6 bans studio splash screens, not the game's own title on its menu.
 */

import type Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { SPRITE_KEYS } from '../../assets/keys';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';

const TITLE_CENTRE_Y = 110;
const TITLE_WORDMARK_HEIGHT = 120;
const FALLBACK_TITLE_DROP = 10;
const QUARTER_TURN_DEG = 90;

/** Paints the cloud background, the wreath frame and the wordmark. */
export function buildShopTitle(scene: Phaser.Scene, titleY: number = TITLE_CENTRE_Y): void {
  scene.add.rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud).setOrigin(0);
  const hasArt =
    scene.textures.exists(SPRITE_KEYS.titleFlourish) &&
    scene.textures.exists(SPRITE_KEYS.titleWordmark);
  if (!hasArt) {
    scene.add
      .text(
        GAME_WIDTH / 2,
        titleY + FALLBACK_TITLE_DROP,
        "GRANNY'S SPIN SPLASH",
        textStyle('displayXL', COLOUR_HEX.grannyPink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    return;
  }
  const frame = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, SPRITE_KEYS.titleFlourish);
  // The wreath is painted wide. On an upright phone it is turned a quarter turn, so it still
  // frames the screen instead of being cropped to two bands across it (David, 2026-11-30).
  const [across, down] = view.portrait ? [frame.height, frame.width] : [frame.width, frame.height];
  if (view.portrait) frame.setAngle(QUARTER_TURN_DEG);
  frame.setScale(Math.max(view.width / across, view.height / down));
  const wordmark = scene.add.image(GAME_WIDTH / 2, titleY, SPRITE_KEYS.titleWordmark);
  wordmark.setScale(TITLE_WORDMARK_HEIGHT / wordmark.height);
}
