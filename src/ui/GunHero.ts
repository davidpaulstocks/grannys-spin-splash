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
import { EASE } from '../utils/tween';
import { textStyle } from '../utils/typography';
import { addPowerPill, powerNumber } from './gunRarity';
import { drawCoinIcon } from './icons';
import {
  addHeroButtons,
  addPips,
  rowText,
  SIDE_BY_SIDE_WIDTH,
  type ButtonLock,
} from './gunHeroParts';
import type { GunCardRow, GunCardState } from './gunCardState.types';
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
}

export interface GunHero {
  readonly container: Phaser.GameObjects.Container;
  /** Redraws for `state`; with `bounceFrom`, pips from there up pop in and the coin line counts. */
  show(state: GunCardState, bounceFrom?: number): void;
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
const PIPS_Y = [0.66, 0.6] as const;
const PIPS_WIDTH = 200;
const PIPS_GAP = 24;
const WORDS_PADDING = 64;
const WORDS_DROP = 36;
const WORDS_GAP = 8;
const TICK_MS = 500;
/** Room kept under the words for the buttons: two stacked, or one. */
const BLAST_STACK_RESERVE = 234;
const BUTTON_RESERVE = 110;
const MIN_WORDS_HEIGHT = 30;
const COINS_PREFIX = 'Coins';
const COIN_RADIUS = 13;
const COIN_SPACE = COIN_RADIUS * 2 + 12;

/** Builds the panel (empty until `show` is called). */
export function createGunHero(scene: Phaser.Scene, config: GunHeroConfig): GunHero {
  const container = scene.add.container(0, 0);
  const lock: ButtonLock = { until: 0 };
  let lastGunId = '';
  let lastRows: readonly GunCardRow[] = [];
  let lastState: GunCardState | null = null;
  let tick: Phaser.Tweens.Tween | null = null;
  const top = config.y - config.height / 2;
  const bottom = config.y + config.height / 2;

  const show = (state: GunCardState, bounceFrom?: number): void => {
    container.each((child: Phaser.GameObjects.GameObject) => scene.tweens.killTweensOf(child));
    tick?.remove();
    tick = null;
    container.removeAll(true);
    const previous = lastGunId === state.gunId ? lastRows : [];
    lastGunId = state.gunId;
    lastRows = state.rows;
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

    if (state.owned) {
      const row = state.rows.find((r) => r.prefix === COINS_PREFIX) ?? state.rows[0];
      const y = top + config.height * PIPS_Y[shape];
      const lineX = row ? addCoinLine(row, previous, y, bounceFrom !== undefined) : 0;
      addPips(scene, container, lineX, y, state.level, bounceFrom);
    } else {
      const row = state.rows[0];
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

  /**
   * The line of numbers beside the pips ("Coins ×2.3 → ×2.6"); counts from what was shown a moment
   * ago after an upgrade. Returns the x the pips should be centred on so the pair is centred.
   */
  const addCoinLine = (
    row: GunCardRow,
    previous: readonly GunCardRow[],
    y: number,
    counting: boolean,
  ): number => {
    // The coin picture says "coins"; the words are only the numbers.
    const bare: GunCardRow = { ...row, prefix: '' };
    const text = scene.add
      .text(
        0,
        y,
        rowText(bare, row.from, row.to ?? row.from),
        textStyle('menuBody', COLOUR_HEX.grannyPink, COLOUR_HEX.cloud),
      )
      .setOrigin(0, 0.5);
    const maxWidth = config.width - WORDS_PADDING - PIPS_WIDTH - PIPS_GAP;
    fitWidth(text, maxWidth);
    const total = PIPS_WIDTH + PIPS_GAP + COIN_SPACE + text.displayWidth;
    const left = config.x - total / 2;
    text.setX(left + PIPS_WIDTH + PIPS_GAP + COIN_SPACE);
    container.add([addCoin(text.x - COIN_SPACE + COIN_RADIUS, y), text]);
    const old = previous.find((r) => r.prefix === row.prefix);
    if (counting && old) {
      tick = scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: TICK_MS,
        ease: EASE.standardOut,
        onUpdate: (tween) => {
          const t = tween.getValue() ?? 1;
          const a = old.from + (row.from - old.from) * t;
          const b =
            row.to === undefined ? a : (old.to ?? row.to) + (row.to - (old.to ?? row.to)) * t;
          text.setText(rowText(bare, a, b)).setScale(1);
          fitWidth(text, maxWidth);
        },
      });
    }
    return left + PIPS_WIDTH / 2;
  };

  return {
    container,
    show,
    refreshArt: () => {
      if (lastState) show(lastState);
    },
  };
}
