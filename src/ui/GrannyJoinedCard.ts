/**
 * The "what next" card when this gig's stars have just brought a granny into
 * the band: gold ribbon, her picture, her name large, her talent in one line,
 * and one USE HER button that plays her entrance. It takes the slot the
 * reward card would have, ahead of a new world, for that one screen.
 */

import type Phaser from 'phaser';

import { playStarChime } from '../audio/ResultsMusic';
import { SPRITE_KEYS } from '../assets/keys';
import type { GrannyDef } from '../entities/granny/granny.types';
import { spawnConfetti } from '../entities/waterParticle/splashVFX';
import { COLOUR, COLOUR_HEX } from '../utils/colour';
import { DURATION, EASE } from '../utils/tween';
import { textStyle } from '../utils/typography';
import { createButton } from './Button';
import { createPanel } from './Panel';

export interface GrannyJoinedCardConfig {
  /** Centre of the card. */
  readonly x: number;
  readonly y: number;
  readonly granny: GrannyDef;
  readonly onUse: () => void;
}

export interface GrannyJoinedCard {
  readonly container: Phaser.GameObjects.Container;
  /** A little drop-in, chime and confetti; call when the card appears. */
  celebrate(): void;
}

export const GRANNY_JOINED_CARD_WIDTH = 760;
export const GRANNY_JOINED_CARD_HEIGHT = 140;

/** Offsets from the card's top-left. */
const PICTURE_CENTRE_X = 84;
const PICTURE_TOP = 22;
const PICTURE_HEIGHT = 110;
const TEXT_X = 160;
const NAME_Y = 64;
const TALENT_Y = 110;
const TEXT_MAX_WIDTH = 330;
const BUTTON_X = GRANNY_JOINED_CARD_WIDTH - 24 - 110;
const BUTTON_Y = 74;
const BUTTON_MIN_WIDTH = 220;
const DROP_IN_PX = 16;

/** Builds the card (a Container, so the scene can fade it in) and returns it. */
export function createGrannyJoinedCard(
  scene: Phaser.Scene,
  config: GrannyJoinedCardConfig,
): GrannyJoinedCard {
  const { granny } = config;
  const left = config.x - GRANNY_JOINED_CARD_WIDTH / 2;
  const top = config.y - GRANNY_JOINED_CARD_HEIGHT / 2;
  const container = scene.add.container(0, 0);
  container.add(
    createPanel(scene, {
      x: config.x,
      y: config.y,
      width: GRANNY_JOINED_CARD_WIDTH,
      height: GRANNY_JOINED_CARD_HEIGHT,
      ribbon: 'JOINED THE BAND!',
      ribbonColour: COLOUR.sunnyGold,
    }),
  );

  const key = SPRITE_KEYS.grannyPose(granny.id, 'front');
  if (scene.textures.exists(key)) {
    const picture = scene.add
      .image(left + PICTURE_CENTRE_X, top + PICTURE_TOP, key)
      .setOrigin(0.5, 0);
    picture.setScale(PICTURE_HEIGHT / picture.height);
    container.add(picture);
  }

  const name = scene.add
    .text(
      left + TEXT_X,
      top + NAME_Y,
      granny.name,
      textStyle('displayL', COLOUR_HEX.ink, COLOUR_HEX.cloud),
    )
    .setOrigin(0, 0.5);
  if (name.width > TEXT_MAX_WIDTH) name.setScale(TEXT_MAX_WIDTH / name.width);
  const talent = scene.add
    .text(
      left + TEXT_X,
      top + TALENT_Y,
      `${granny.talent.name}: ${granny.talent.line}`,
      textStyle('bodyM', COLOUR_HEX.ink, COLOUR_HEX.cloud),
    )
    .setOrigin(0, 0.5);
  if (talent.width > TEXT_MAX_WIDTH) talent.setScale(TEXT_MAX_WIDTH / talent.width);
  container.add([name, talent]);
  container.add(
    createButton(scene, {
      x: left + BUTTON_X,
      y: top + BUTTON_Y,
      label: 'USE HER',
      variant: 'secondary',
      size: 'md',
      minWidth: BUTTON_MIN_WIDTH,
      onClick: config.onUse,
    }),
  );

  return {
    container,
    celebrate: () => {
      container.setY(-DROP_IN_PX);
      scene.tweens.add({
        targets: container,
        y: 0,
        duration: DURATION.celebration,
        ease: EASE.bouncy,
      });
      playStarChime(2);
      spawnConfetti(scene, config.x, config.y, [
        granny.colour,
        COLOUR.sunnyGold,
        COLOUR.cloud,
        COLOUR.grannyPink,
      ]);
    },
  };
}
