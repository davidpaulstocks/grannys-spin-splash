/** The Gold Record reveal's "what you got" card: a Cloud card with a rarity rim, the prize's picture, its name and the coins it paid. */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../assets/keys';
import { PAINTS } from '../../../entities/waterParticle/paints.data';
import { bakeGraphicsRect, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { formatCount } from '../../../utils/formatCount';
import { textStyle } from '../../../utils/typography';
import type { PrizeCard } from './applyPrize';
import { REVEAL } from './path.data';
import { PATH_ART } from './pathStripArt';

const RADIUS = 28;
const RIM = 10;
const PICTURE_SHARE = 0.5;
const NAME_Y = 0.22;
const COINS_Y = 0.35;
const PICTURE_Y = -0.12;
const BAND_H = 22;
const BAND_W_SHARE = 0.7;

/** The card's body, drawn once per rarity colour. */
function bakeCard(scene: Phaser.Scene, rim: number): string {
  const key = `path-card-${rim.toString(16)}`;
  const w = REVEAL.cardWidth;
  const h = REVEAL.cardHeight;
  bakeGraphicsRect(scene, key, w / 2 + RIM, h / 2 + RIM, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -w / 2 - RIM,
      -h / 2 - RIM,
      w + RIM * 2,
      h + RIM * 2,
      RADIUS + RIM,
    );
    g.fillStyle(rim, 1).fillRoundedRect(
      -w / 2 - RIM / 2,
      -h / 2 - RIM / 2,
      w + RIM,
      h + RIM,
      RADIUS + RIM / 2,
    );
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(-w / 2, -h / 2, w, h, RADIUS);
  });
  return key;
}

/** A band of a water paint's colours (a rainbow's stripes), drawn once, for the paint prize. */
function bakePaintBand(scene: Phaser.Scene, paintId: string): string | null {
  const paint = PAINTS.find((p) => p.id === paintId);
  if (!paint || paint.colours.length === 0) return null;
  const key = `path-paint-${paintId}`;
  const w = REVEAL.cardWidth * BAND_W_SHARE;
  const seg = w / paint.colours.length;
  bakeGraphicsRect(scene, key, w / 2, BAND_H / 2, (g) => {
    paint.colours.forEach((c, i) =>
      g.fillStyle(c, 1).fillRect(-w / 2 + i * seg, -BAND_H / 2, seg + 1, BAND_H),
    );
  });
  return key;
}

/** The card's picture key for the prize, or null for a drawn icon. */
export function cardPictureKey(scene: Phaser.Scene, card: PrizeCard): string | null {
  const key =
    card.blasterId !== null
      ? SPRITE_KEYS.gun(card.blasterId)
      : card.grannyId !== null
        ? SPRITE_KEYS.grannyPose(card.grannyId, 'front')
        : null;
  return key !== null && scene.textures.exists(key) ? key : null;
}

/** Builds the card centred on (0, 0) with its parts as children of one container. */
export function buildPrizeCard(
  scene: Phaser.Scene,
  card: PrizeCard,
  rim: number,
): Phaser.GameObjects.Container {
  const w = REVEAL.cardWidth;
  const h = REVEAL.cardHeight;
  const box = scene.add.container(0, 0);
  box.add(scene.add.image(0, 0, bakeCard(scene, rim)).setScale(BAKED_SCALE));
  const maxPic = Math.min(w, h) * PICTURE_SHARE;
  const pictureKey = cardPictureKey(scene, card);
  if (pictureKey !== null) {
    const pic = scene.add.image(0, h * PICTURE_Y, pictureKey);
    box.add(pic.setScale(Math.min(maxPic / pic.height, (w * 0.8) / pic.width)));
  } else {
    const icon = scene.add.image(0, h * PICTURE_Y, PATH_ART.icon(card.kind));
    box.add(icon.setScale((maxPic / 48) * BAKED_SCALE));
  }
  const band = card.paintId === null ? null : bakePaintBand(scene, card.paintId);
  if (band !== null)
    box.add(scene.add.image(0, h * PICTURE_Y + maxPic * 0.55, band).setScale(BAKED_SCALE));
  const name = scene.add
    .text(0, h * NAME_Y, card.name, textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.ink))
    .setOrigin(0.5);
  if (name.width > w * 0.9) name.setScale((w * 0.9) / name.width);
  box.add(name);
  if (card.coins > 0) {
    box.add(
      scene.add
        .text(
          0,
          h * COINS_Y,
          `+${formatCount(card.coins)}`,
          textStyle('bodyL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
        )
        .setOrigin(0.5),
    );
  }
  return box;
}
