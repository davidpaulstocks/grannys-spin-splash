/**
 * The tour bus overlay's pictures, each made once: the "N more" pill, an exhaust puff and a drawn chest
 * (closed and open) for when the painted chest is not loaded. (The bus itself is `bus/topBus.ts`.)
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { CHEST, TO_GO_PILL as PILL } from './bus.data';
import { PUFFS } from './bus/busMap.data';

/** The painted chest's two pictures (the same files the show's chest uses). */
export const PAINTED_CHEST = {
  closed: SPRITE_KEYS.mapObject('chest_closed'),
  open: SPRITE_KEYS.mapObject('chest_open'),
  closedPath: SPRITE_KEYS.mapObjectPath('chest_closed'),
  openPath: SPRITE_KEYS.mapObjectPath('chest_open'),
} as const;

export const BUS_ART = {
  puff: 'tour-bus-puff',
  chestClosed: 'tour-bus-chest-closed',
  chestOpen: 'tour-bus-chest-open',
  pill: 'tour-bus-pill',
} as const;

const OUTLINE = 4;
const WOOD = 0xa9673a;

/** The chest's texture key, closed or open: painted when loaded, else drawn. */
export function chestKey(scene: Phaser.Scene, open: boolean): string {
  const painted = open ? PAINTED_CHEST.open : PAINTED_CHEST.closed;
  if (scene.textures.exists(painted)) return painted;
  return open ? BUS_ART.chestOpen : BUS_ART.chestClosed;
}

/** The pictures the overlay would like fetched ahead: the painted chest. */
export function busPictures(): readonly { key: string; path: string }[] {
  const list = [
    { key: PAINTED_CHEST.closed, path: PAINTED_CHEST.closedPath },
    { key: PAINTED_CHEST.open, path: PAINTED_CHEST.openPath },
  ];
  return list;
}

/** Bakes the overlay's drawn pictures (does nothing for those already made). */
export function bakeBusArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, BUS_ART.puff, PUFFS.radius + 1, (g) => {
    g.fillStyle(COLOUR.cloud, PUFFS.alpha);
    g.fillCircle(0, 0, PUFFS.radius);
  });
  bakeGraphicsRect(
    scene,
    BUS_ART.pill,
    PILL.width / 2 + OUTLINE,
    PILL.height / 2 + OUTLINE,
    (g) => {
      g.fillStyle(COLOUR.ink, 1);
      g.fillRoundedRect(
        -PILL.width / 2 - OUTLINE,
        -PILL.height / 2 - OUTLINE,
        PILL.width + OUTLINE * 2,
        PILL.height + OUTLINE * 2,
        PILL.height / 2 + OUTLINE,
      );
      g.fillStyle(COLOUR.cloud, 1);
      g.fillRoundedRect(
        -PILL.width / 2,
        -PILL.height / 2,
        PILL.width,
        PILL.height,
        PILL.height / 2,
      );
    },
  );
  bakeChest(scene, BUS_ART.chestClosed, false);
  bakeChest(scene, BUS_ART.chestOpen, true);
}

/** The drawn chest, about CHEST.height tall: a wooden box with a gold band; open, its lid stands back and gold shows. */
function bakeChest(scene: Phaser.Scene, key: string, open: boolean): void {
  const h = CHEST.height;
  const w = h * 1.25;
  bakeGraphicsRect(scene, key, w / 2 + OUTLINE, h / 2 + OUTLINE + (open ? h * 0.3 : 0), (g) => {
    const top = -h / 2;
    const lid = h * 0.38;
    const lidTop = open ? top - h * 0.3 : top;
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(
      -w / 2 - OUTLINE,
      top + lid - OUTLINE,
      w + OUTLINE * 2,
      h - lid + OUTLINE * 2,
      10,
    );
    g.fillRoundedRect(-w / 2 - OUTLINE, lidTop - OUTLINE, w + OUTLINE * 2, lid + OUTLINE * 2, 18);
    if (open) {
      g.fillStyle(COLOUR.sunnyGold, 1);
      g.fillEllipse(0, top + lid, w * 0.8, h * 0.3);
    }
    g.fillStyle(WOOD, 1);
    g.fillRoundedRect(-w / 2, top + lid, w, h - lid, 8);
    g.fillStyle(shade(WOOD, 1.15), 1);
    g.fillRoundedRect(-w / 2, lidTop, w, lid, 16);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRect(-7, lidTop, 14, lid);
    g.fillRect(-7, top + lid, 14, h - lid);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, top + lid + 8, 6);
  });
}
