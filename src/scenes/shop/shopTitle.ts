/**
 * The Shop's backdrop and title: the illustrated wreath scaled to frame the
 * whole screen behind everything (a wide painting sideways, a tall one for a
 * phone held upright, `frameFit`), and the wordmark near the top.
 * Falls back to plain styled text when either picture failed to load. CLAUDE.md
 * §3 rule 6 bans studio splash screens, not the game's own title on its menu.
 */

import type Phaser from 'phaser';

import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { SPRITE_KEYS } from '../../assets/keys';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { COVER_HEIGHT, COVER_LEFT, COVER_TOP, COVER_WIDTH, view } from '../../utils/view';
import { frameFit } from './frameFit';

const TITLE_CENTRE_Y = 110;
const TITLE_WORDMARK_HEIGHT = 120;
const FALLBACK_TITLE_DROP = 10;
const QUARTER_TURN_DEG = 90;
const QUIET_FRAME_ALPHA = 0.35;

export interface ShopTitleOptions {
  /** False draws the frame only, with no wordmark and no fallback title. */
  readonly wordmark?: boolean;
}

/** Paints the cloud background, the wreath frame and (unless `options.wordmark` is false) the wordmark. */
export function buildShopTitle(
  scene: Phaser.Scene,
  titleY: number = TITLE_CENTRE_Y,
  options: ShopTitleOptions = {},
): void {
  const withWordmark = options.wordmark !== false;
  scene.add.rectangle(COVER_LEFT, COVER_TOP, COVER_WIDTH, COVER_HEIGHT, COLOUR.cloud).setOrigin(0);
  const wide = SPRITE_KEYS.titleFlourish;
  const tall = SPRITE_KEYS.titleFlourishTall;
  const has = (key: string): boolean => scene.textures.exists(key);
  if (!has(SPRITE_KEYS.titleWordmark) || !(has(wide) || has(tall))) {
    if (!withWordmark) return;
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
  // The frame painted for the way the screen is held; the other one, cropped or turned, until it arrives.
  const wanted = view.portrait ? tall : wide;
  const shown = has(wanted) ? wanted : has(tall) ? tall : wide;
  const frame = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, shown);
  // Behind a picker the frame is only a wash of colour: its tiles and panels are what should be seen.
  if (!withWordmark) frame.setAlpha(QUIET_FRAME_ALPHA);
  const place = (): void => {
    const isTall = frame.texture.key === tall;
    if (view.portrait && !isTall) {
      // The wide frame on an upright phone: a quarter turn, so it still frames the screen.
      frame.setAngle(QUARTER_TURN_DEG);
      frame.setScale(Math.max(view.width / frame.height, view.height / frame.width));
      return;
    }
    frame.setAngle(0);
    if (isTall) {
      const fit = frameFit(view.width, view.height, frame.width, frame.height);
      frame.setScale(fit.x, fit.y);
    } else {
      // The wide frame covers the screen with no distortion, as it always has.
      frame.setScale(Math.max(view.width / frame.width, view.height / frame.height));
    }
  };
  place();
  if (!has(wanted)) {
    const path = view.portrait ? SPRITE_KEYS.titleFlourishTallPath : SPRITE_KEYS.titleFlourishPath;
    scene.load.image(wanted, path);
    scene.load.once(`filecomplete-image-${wanted}`, () => {
      if (!frame.active) return;
      frame.setTexture(wanted);
      place();
    });
    scene.load.start();
  }
  if (!withWordmark) return;
  const wordmark = scene.add.image(GAME_WIDTH / 2, titleY, SPRITE_KEYS.titleWordmark);
  wordmark.setScale(TITLE_WORDMARK_HEIGHT / wordmark.height);
}
