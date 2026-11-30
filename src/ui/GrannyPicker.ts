/**
 * Home's granny picker: every granny side by side on one panel, opened by a
 * tap on Granny. One the player has can be put to use with one tap (her
 * talent is on her tile); one still to come says the stars she joins at.
 * The owner: "the shop is quite a few clicks away, and people never click in
 * there to change the granny".
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../assets/keys';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { GRANNY_DEFS } from '../entities/granny/granny.data';
import type { GrannyDef } from '../entities/granny/granny.types';
import { isGrannyJoined, joinLine } from '../systems/GrannyJoining';
import type { SaveData } from '../types/save';
import { COLOUR, COLOUR_HEX, shade } from '../utils/colour';
import { pillRadius } from '../utils/math';
import { textStyle } from '../utils/typography';
import { createButton } from './Button';
import { createPanel } from './Panel';
import { COVER_HEIGHT, COVER_WIDTH } from '../utils/view';

export interface GrannyPickerConfig {
  /** The save as it was when the picker opened (who has joined, who is in use, who is new). */
  readonly save: SaveData;
  /** A joined granny who is not in use was tapped. The picker has already closed. */
  readonly onPick: (grannyId: string) => void;
}

export interface GrannyPickerHandle {
  close(): void;
}

/** Above the screen's own buttons, below a reveal or an entrance (1000). */
const PICKER_DEPTH = 900;
const DIM_ALPHA = 0.72;
const PANEL_X = GAME_WIDTH / 2;
const PANEL_Y = 366;
const PANEL_WIDTH = 1164;
const PANEL_HEIGHT = 476;
const CLOSE_Y = 664;

const TILE_WIDTH = 176;
const TILE_HEIGHT = 400;
const TILE_GAP = 12;
const TILE_TOP = PANEL_Y - PANEL_HEIGHT / 2 + 50;
const TILE_RADIUS = 20;
const TILE_FILL = shade(COLOUR.cloud, 0.95);
const TILE_OUTLINE_PX = 4;
const IN_USE_OUTLINE_PX = 6;

/** Offsets from a tile's top. */
const PICTURE_BOTTOM = 196;
const PICTURE_MAX_HEIGHT = 178;
const PICTURE_MAX_WIDTH = 152;
const NAME_Y = 216;
const TALENT_NAME_Y = 242;
const TALENT_LINE_Y = 255;
const TEXT_WIDTH = TILE_WIDTH - 20;
const STATUS_Y = 362;
const USE_MIN_WIDTH = 136;
const TO_COME_ALPHA = 0.4;

const PILL_HEIGHT = 30;
const PILL_PADDING = 24;
const PILL_OUTLINE_PX = 3;
const NEW_PILL_INSET_X = 34;
const NEW_PILL_INSET_Y = 22;

/** A small rounded tag with a word on it, centred on (x, y). */
function addPill(
  scene: Phaser.Scene,
  into: Phaser.GameObjects.Container,
  at: { x: number; y: number },
  word: string,
  fill: number,
): void {
  const label = scene.add
    .text(at.x, at.y, word, textStyle('bodyM', COLOUR_HEX.ink, COLOUR_HEX.ink))
    .setOrigin(0.5);
  const width = label.width + PILL_PADDING;
  const bg = scene.add.graphics();
  const left = at.x - width / 2;
  const top = at.y - PILL_HEIGHT / 2;
  bg.fillStyle(fill, 1);
  bg.fillRoundedRect(left, top, width, PILL_HEIGHT, pillRadius(width, PILL_HEIGHT));
  bg.lineStyle(PILL_OUTLINE_PX, COLOUR.ink, 1);
  bg.strokeRoundedRect(left, top, width, PILL_HEIGHT, pillRadius(width, PILL_HEIGHT));
  into.add([bg, label]);
}

/** Opens the picker over `scene` and returns a handle to close it. */
export function showGrannyPicker(
  scene: Phaser.Scene,
  config: GrannyPickerConfig,
): GrannyPickerHandle {
  const { save } = config;
  const root = scene.add.container(0, 0).setDepth(PICKER_DEPTH);
  let open = true;
  const close = (): void => {
    if (!open) return;
    open = false;
    root.destroy();
  };
  const pick = (id: string): void => {
    if (!open) return;
    close();
    config.onPick(id);
  };

  const dim = scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, COVER_WIDTH, COVER_HEIGHT, COLOUR.ink, DIM_ALPHA)
    .setInteractive();
  dim.on('pointerup', close);
  root.add(dim);
  // A plate under the panel that swallows taps, so a tap between tiles does not close the picker.
  const plate = scene.add.zone(PANEL_X, PANEL_Y, PANEL_WIDTH, PANEL_HEIGHT).setInteractive();
  root.add(plate);
  root.add(
    createPanel(scene, {
      x: PANEL_X,
      y: PANEL_Y,
      width: PANEL_WIDTH,
      height: PANEL_HEIGHT,
      ribbon: 'CHOOSE YOUR GRANNY',
    }),
  );

  const rowWidth = GRANNY_DEFS.length * TILE_WIDTH + (GRANNY_DEFS.length - 1) * TILE_GAP;
  const firstX = PANEL_X - rowWidth / 2 + TILE_WIDTH / 2;
  GRANNY_DEFS.forEach((granny, i) => {
    const x = firstX + i * (TILE_WIDTH + TILE_GAP);
    addTile(scene, root, granny, x, save, pick);
  });

  root.add(
    createButton(scene, {
      x: PANEL_X,
      y: CLOSE_Y,
      label: 'CLOSE',
      variant: 'secondary',
      size: 'sm',
      onClick: close,
    }),
  );
  return { close };
}

/** One granny's tile, centred on `x`. */
function addTile(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container,
  granny: GrannyDef,
  x: number,
  save: SaveData,
  pick: (id: string) => void,
): void {
  const joined = isGrannyJoined(save, granny);
  const inUse = save.selectedGrannyId === granny.id;
  const left = x - TILE_WIDTH / 2;

  const bg = scene.add.graphics();
  bg.fillStyle(TILE_FILL, 1);
  bg.fillRoundedRect(left, TILE_TOP, TILE_WIDTH, TILE_HEIGHT, TILE_RADIUS);
  if (inUse) bg.lineStyle(IN_USE_OUTLINE_PX, COLOUR.sunnyGold, 1);
  else bg.lineStyle(TILE_OUTLINE_PX, joined ? granny.colour : COLOUR.softSlate, joined ? 1 : 0.5);
  bg.strokeRoundedRect(left, TILE_TOP, TILE_WIDTH, TILE_HEIGHT, TILE_RADIUS);
  root.add(bg);

  const key = SPRITE_KEYS.grannyPose(granny.id, 'front');
  if (scene.textures.exists(key)) {
    const picture = scene.add.image(x, TILE_TOP + PICTURE_BOTTOM, key).setOrigin(0.5, 1);
    picture.setScale(
      Math.min(PICTURE_MAX_HEIGHT / picture.height, PICTURE_MAX_WIDTH / picture.width),
    );
    if (!joined) picture.setAlpha(TO_COME_ALPHA);
    root.add(picture);
  }

  const dimText = joined ? 1 : 0.6;
  const name = scene.add
    .text(x, TILE_TOP + NAME_Y, granny.name, textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.ink))
    .setOrigin(0.5)
    .setAlpha(dimText);
  if (name.width > TEXT_WIDTH) name.setScale(TEXT_WIDTH / name.width);
  const talentName = scene.add
    .text(
      x,
      TILE_TOP + TALENT_NAME_Y,
      granny.talent.name,
      textStyle('bodyM', COLOUR_HEX.grannyPink, COLOUR_HEX.grannyPink),
    )
    .setOrigin(0.5)
    .setAlpha(dimText);
  const talentLine = scene.add
    .text(x, TILE_TOP + TALENT_LINE_Y, granny.talent.line, {
      ...textStyle('bodyM', COLOUR_HEX.ink, COLOUR_HEX.ink),
      align: 'center',
      wordWrap: { width: TEXT_WIDTH },
    })
    .setOrigin(0.5, 0)
    .setAlpha(dimText);
  root.add([name, talentName, talentLine]);

  const status = { x, y: TILE_TOP + STATUS_Y };
  if (inUse) {
    addPill(scene, root, status, 'IN USE', COLOUR.sunnyGold);
    return;
  }
  if (!joined) {
    root.add(
      scene.add
        .text(
          status.x,
          status.y,
          joinLine(granny),
          textStyle('bodyM', COLOUR_HEX.softSlate, COLOUR_HEX.softSlate),
        )
        .setOrigin(0.5),
    );
    return;
  }
  // Hers to use: the whole tile is a button, and so is USE HER at its foot.
  const zone = scene.add
    .zone(x, TILE_TOP + TILE_HEIGHT / 2, TILE_WIDTH, TILE_HEIGHT)
    .setInteractive({ useHandCursor: true });
  zone.on('pointerup', () => pick(granny.id));
  root.add(zone);
  root.add(
    createButton(scene, {
      x: status.x,
      y: status.y,
      label: 'USE HER',
      variant: 'secondary',
      size: 'sm',
      minWidth: USE_MIN_WIDTH,
      onClick: () => pick(granny.id),
    }),
  );
  if (granny.starsToJoin > 0 && !save.grannySeen.includes(granny.id)) {
    addPill(
      scene,
      root,
      { x: left + NEW_PILL_INSET_X, y: TILE_TOP + NEW_PILL_INSET_Y },
      'NEW',
      COLOUR.grannyPink,
    );
  }
}
