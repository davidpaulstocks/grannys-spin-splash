/**
 * The Guns screen's big panel for the shown gun: its name, a large picture, its rarity and POWER,
 * then for an owned gun five big level pips and one line of what the next level does and ONE big
 * UPGRADE button, for a gun not owned one line of what it does with BUY and SEE IT BLAST. After
 * an upgrade the new pip pops in with a sparkle and the coin line counts to its new value; the
 * button is locked for a moment so it cannot be hammered, and shakes when coins are short.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { GUN_DEFS } from '../entities/gun/gun.data';
import { COLOUR, COLOUR_HEX, shade } from '../utils/colour';
import { textStyle } from '../utils/typography';
import { addPowerPill, powerNumber } from './gunRarity';
import { drawCoinIcon } from './icons';
import { addHeroButtons, rowText, SIDE_BY_SIDE_WIDTH, type ButtonLock } from './gunHeroParts';
import type { GunCardState } from './gunCardState.types';
import { createPanel } from './Panel';
import { fitWidth, wrapFit } from './RewardParts';

export interface GunHeroConfig {
  /** Centre and size of the panel. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** The action button was pressed; true when it went through, false when coins were short. */
  readonly onAction: (gunId: string) => boolean;
  /** SEE IT BLAST: open the preview of a gun not owned yet. */
  readonly onBlast: (gunId: string) => void;
  /** GET IT NOW: a rewarded video for the next blaster. */
  readonly onAd: (gunId: string) => void;
}

export interface GunHero {
  readonly container: Phaser.GameObjects.Container;
  /** Redraws for `state`. */
  show(state: GunCardState): void;
  /** Redraws the panel as last shown (a picture has arrived). */
  refreshArt(): void;
}

const SIDE_PADDING = 48;
const NAME_Y = 40;
/** Shares of the panel's height, as [wide panel, narrow panel]: a narrow one (the sideways column) stacks two buttons, so its picture and words sit higher. */
const IMAGE_Y = [0.31, 0.27] as const;
const IMAGE_BOX_W_PADDING = 96;
const IMAGE_BOX_H = [0.34, 0.3] as const;
const PILL_Y = [0.53, 0.47] as const;
const WORDS_PADDING = 64;
const WORDS_DROP = 36;
const WORDS_GAP = 8;
/** Room kept under the words for the buttons: two stacked, or one. */
const BLAST_STACK_RESERVE = 234;
const BUTTON_RESERVE = 110;
const MIN_WORDS_HEIGHT = 30;
const COIN_RADIUS = 13;
const COIN_SPACE = COIN_RADIUS * 2 + 12;

/** Builds the panel (empty until `show` is called). */
export function createGunHero(scene: Phaser.Scene, config: GunHeroConfig): GunHero {
  const container = scene.add.container(0, 0);
  const lock: ButtonLock = { until: 0 };
  let lastState: GunCardState | null = null;
  const top = config.y - config.height / 2;
  const bottom = config.y + config.height / 2;

  const show = (state: GunCardState): void => {
    container.each((child: Phaser.GameObjects.GameObject) => scene.tweens.killTweensOf(child));
    container.removeAll(true);
    lastState = state;
    container.add(createPanel(scene, config));

    const def = GUN_DEFS.find((g) => g.id === state.gunId);
    if (!def) return;
    const name = scene.add
      .text(
        config.x,
        top + NAME_Y,
        def.name,
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.cloud),
      )
      .setOrigin(0.5);
    fitWidth(name, config.width - SIDE_PADDING);
    container.add(name);

    const shape = config.width < SIDE_BY_SIDE_WIDTH ? 1 : 0;
    const key = SPRITE_KEYS.gun(def.id);
    if (scene.textures.exists(key)) {
      const image = scene.add.image(config.x, top + config.height * IMAGE_Y[shape], key);
      image.setScale(
        Math.min(
          (config.width - IMAGE_BOX_W_PADDING) / image.width,
          (config.height * IMAGE_BOX_H[shape]) / image.height,
        ),
      );
      container.add(image);
    }
    const level = state.owned ? state.level : 1;
    const pillY = top + config.height * PILL_Y[shape];
    container.add(
      addPowerPill(scene, config.x, pillY, powerNumber(def.id, level), def.rarity, true, true),
    );

    const row = state.rows[0];
    {
      if (row) {
        const words = scene.add
          .text(config.x, pillY + WORDS_DROP, rowText(row, row.from, row.from), {
            ...textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.cloud),
            align: 'center',
          })
          .setOrigin(0.5, 0);
        const stacked = state.canBlast === true && config.width < SIDE_BY_SIDE_WIDTH;
        const buttonsTop = bottom - (stacked ? BLAST_STACK_RESERVE : BUTTON_RESERVE);
        wrapFit(
          words,
          config.width - WORDS_PADDING,
          Math.max(MIN_WORDS_HEIGHT, buttonsTop - words.y - WORDS_GAP),
        );
        container.add([
          addCoin(
            words.x - words.displayWidth / 2 - COIN_SPACE + COIN_RADIUS,
            words.y + words.displayHeight / 2,
          ),
          words,
        ]);
      }
    }
    // Interactive children go last so they win input.
    addHeroButtons(
      scene,
      container,
      {
        x: config.x,
        bottom,
        width: config.width,
        state,
        onAction: () => config.onAction(state.gunId),
        onBlast: () => config.onBlast(state.gunId),
        onAd: () => config.onAd(state.gunId),
      },
      lock,
    );
  };

  /** A small gold coin, standing for the word "coins". */
  const addCoin = (x: number, y: number): Phaser.GameObjects.Graphics => {
    const coin = scene.add.graphics({ x, y });
    drawCoinIcon(coin, COIN_RADIUS + 3, COLOUR.ink, COLOUR.ink);
    drawCoinIcon(coin, COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, 0.72));
    return coin;
  };

  return {
    container,
    show,
    refreshArt: () => {
      if (lastState) show(lastState);
    },
  };
}
