/**
 * What is new, shown in pictures as a gig begins (2026-12-07). The owner, after playing: worlds
 * "switch kind of nicely, seeming randomly. There's no announcement about why you've switched",
 * and "I don't see any reason or opportunity to switch granny." Play no longer stops at a results
 * screen, so what has just been won has to be said on the way in: a new world, a granny who has
 * joined (she takes the stage at once) and a new blaster each get a card with their picture, a
 * NEW flag and their name, held for a second and a half over the wall while the gig waits.
 *
 * Pictures first: many players do not read English, and a name is the only word on a card.
 */

import type Phaser from 'phaser';

import { GRANNY_DEFS } from '../../entities/granny/granny.data';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { fetchGunArt } from '../../entities/gun/gunArtLoader';
import { WORLD_DEFS } from '../../entities/world/world.data';
import { worldThumbKey } from '../../entities/world/worldBackgrounds';
import { addRewardPicture } from '../../ui/RewardParts';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';

/** What a gig that was walked into has to announce: ids of a world just opened, a granny just joined, a blaster just handed over. */
export interface GigNews {
  readonly world?: string | undefined;
  readonly granny?: string | undefined;
  readonly blaster?: string | undefined;
  /** Total stars before and after the gig just passed: the tour beat walks Granny between them. */
  readonly stars?: { readonly before: number; readonly after: number } | undefined;
}

/** How long the gig waits before GO when there is news, ms (the cards stay a little longer). */
export const NEWS_BEAT_MS = 1500;

const CARD = { width: 210, height: 196, radius: 24, outline: 5, gap: 16 } as const;
const PICTURE = { width: 170, height: 104, y: -14 } as const;
const FLAG = { width: 86, height: 34, y: -CARD.height / 2 } as const;
const NAME_Y = 66;
const NAME_MAX_WIDTH = CARD.width - 24;
const TIMING = { inMs: 220, holdMs: 1550, outMs: 240, from: 0.6 } as const;
const DEPTH = 500;
/** How far down the screen the row of cards sits, as a share of its height. */
const ROW_AT = 0.4;
/** Where the row sits when the tour beat's strip is above it. */
export const ROW_UNDER_STRIP = 0.6;

/** True when there is anything to announce. */
export function hasNews(news: GigNews | undefined): news is GigNews {
  return news !== undefined && (news.world ?? news.granny ?? news.blaster) !== undefined;
}

/** Shows the cards over the wall; they leave by themselves. */
export function showNews(
  scene: Phaser.Scene,
  news: GigNews,
  rowAt = ROW_AT,
  holdMs: number = TIMING.holdMs,
): void {
  const items: {
    name: string;
    picture: (x: number, y: number) => Phaser.GameObjects.Image | null;
  }[] = [];
  const world = WORLD_DEFS.find((w) => w.id === news.world);
  if (world) {
    items.push({
      name: world.name,
      picture: (x, y) => {
        const key = worldThumbKey(scene, world.id);
        if (!key) return null;
        const image = scene.add.image(x, y, key);
        return image.setScale(Math.min(PICTURE.width / image.width, PICTURE.height / image.height));
      },
    });
  }
  const granny = GRANNY_DEFS.find((g) => g.id === news.granny);
  if (granny) {
    items.push({
      name: granny.name,
      picture: (x, y) =>
        addRewardPicture(scene, x, y, PICTURE.width, PICTURE.height + 20, {
          kind: 'granny',
          id: granny.id,
        }),
    });
  }
  const blaster = GUN_DEFS.find((g) => g.id === news.blaster);
  if (blaster) {
    items.push({
      name: blaster.name,
      picture: (x, y) =>
        addRewardPicture(scene, x, y, PICTURE.width, PICTURE.height, {
          kind: 'gun',
          id: blaster.id,
        }),
    });
    fetchGunArt(scene, [blaster.id]);
  }
  if (items.length === 0) return;

  const total = items.length * CARD.width + (items.length - 1) * CARD.gap;
  const centreX = (view.left + view.right) / 2;
  const y = view.top + (view.bottom - view.top) * rowAt;
  items.forEach((item, i) => {
    const x = centreX - total / 2 + CARD.width / 2 + i * (CARD.width + CARD.gap);
    const card = scene.add.container(x, y).setDepth(DEPTH);
    const plate = scene.add.graphics();
    plate.fillStyle(COLOUR.ink, 1);
    plate.fillRoundedRect(-CARD.width / 2, -CARD.height / 2, CARD.width, CARD.height, CARD.radius);
    plate.fillStyle(COLOUR.cloud, 1);
    plate.fillRoundedRect(
      -CARD.width / 2 + CARD.outline,
      -CARD.height / 2 + CARD.outline,
      CARD.width - CARD.outline * 2,
      CARD.height - CARD.outline * 2,
      CARD.radius - CARD.outline,
    );
    plate.fillStyle(COLOUR.ink, 1);
    plate.fillRoundedRect(
      -FLAG.width / 2 - 3,
      FLAG.y - FLAG.height / 2 - 3,
      FLAG.width + 6,
      FLAG.height + 6,
      20,
    );
    plate.fillStyle(COLOUR.sunnyGold, 1);
    plate.fillRoundedRect(-FLAG.width / 2, FLAG.y - FLAG.height / 2, FLAG.width, FLAG.height, 17);
    const flag = scene.add
      .text(0, FLAG.y, 'NEW', textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5);
    const name = scene.add
      .text(0, NAME_Y, item.name, textStyle('bodyL', COLOUR_HEX.ink, COLOUR_HEX.cloud))
      .setOrigin(0.5);
    if (name.width > NAME_MAX_WIDTH) name.setScale(NAME_MAX_WIDTH / name.width);
    card.add([plate, flag, name]);
    const picture = item.picture(0, PICTURE.y);
    if (picture) card.add(picture);

    card.setScale(TIMING.from).setAlpha(0);
    scene.tweens.add({
      targets: card,
      scale: 1,
      alpha: 1,
      duration: TIMING.inMs,
      ease: 'Back.easeOut',
    });
    scene.tweens.add({
      targets: card,
      alpha: 0,
      delay: TIMING.inMs + holdMs,
      duration: TIMING.outMs,
      onComplete: () => card.destroy(),
    });
  });
}
