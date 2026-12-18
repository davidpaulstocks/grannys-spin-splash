/**
 * The tour bus overlay's pictures, each made once: the drawn stand-in bus (the painted one, public/sprites/bus/,
 * is used in its place when it is loaded), a road dot, a round
 * thumbnail for each place, the rings and tick a node wears, and a drawn chest (closed and open)
 * for when the painted chest is not loaded.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { RENDER_SCALE } from '../../config';
import { standInTileFill, worldThumbKey } from '../../entities/world/worldBackgrounds';
import { drawTickIcon } from '../../ui/icons';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR, COLOUR_HEX, shade } from '../../utils/colour';
import { BUS, BUS_ART_READY, CHEST, STRIP, TO_GO_PILL as PILL } from './bus.data';

/** The painted bus: its body and its one wheel picture (tools/cut-bus.py). */
export const PAINTED_BUS_ART = {
  body: { key: 'bus_body', path: 'sprites/bus/bus_body.webp' },
  wheel: { key: 'bus_wheel', path: 'sprites/bus/bus_wheel.webp' },
} as const;

/** The painted chest's two pictures (the same files the show's chest uses). */
export const PAINTED_CHEST = {
  closed: SPRITE_KEYS.mapObject('chest_closed'),
  open: SPRITE_KEYS.mapObject('chest_open'),
  closedPath: SPRITE_KEYS.mapObjectPath('chest_closed'),
  openPath: SPRITE_KEYS.mapObjectPath('chest_open'),
} as const;

export const BUS_ART = {
  bus: 'tour-bus-drawn',
  dot: 'tour-bus-dot',
  ringGold: 'tour-bus-ring-gold',
  tick: 'tour-bus-tick',
  chestClosed: 'tour-bus-chest-closed',
  chestOpen: 'tour-bus-chest-open',
  pill: 'tour-bus-pill',
} as const;

const OUTLINE = 4;
const WOOD = 0xa9673a;
const TICK_RADIUS = 16;
const WHEEL_RADIUS = 15;

/** The texture key of the bus to show: the painted one when it is loaded, else the drawn stand-in. */
export function busKey(scene: Phaser.Scene): string {
  return paintedBusLoaded(scene) ? PAINTED_BUS_ART.body.key : BUS_ART.bus;
}

/** True when both painted bus pictures are loaded and the painted bus is switched on. */
export function paintedBusLoaded(scene: Phaser.Scene): boolean {
  return (
    BUS_ART_READY &&
    scene.textures.exists(PAINTED_BUS_ART.body.key) &&
    scene.textures.exists(PAINTED_BUS_ART.wheel.key)
  );
}

/** True when the bus shown is the drawn stand-in (riders are then stood on its roof). */
export function busIsDrawn(scene: Phaser.Scene): boolean {
  return busKey(scene) === BUS_ART.bus;
}

/** The chest's texture key, closed or open: painted when loaded, else drawn. */
export function chestKey(scene: Phaser.Scene, open: boolean): string {
  const painted = open ? PAINTED_CHEST.open : PAINTED_CHEST.closed;
  if (scene.textures.exists(painted)) return painted;
  return open ? BUS_ART.chestOpen : BUS_ART.chestClosed;
}

/** The painted bus has been asked for once this session (it may not exist yet: it is never asked for twice). */
let paintedBusAsked = false;

/** The pictures the overlay would like fetched ahead: the painted chest, and (once a session) the painted bus. */
export function busPictures(scene: Phaser.Scene): readonly { key: string; path: string }[] {
  const list = [
    { key: PAINTED_CHEST.closed, path: PAINTED_CHEST.closedPath },
    { key: PAINTED_CHEST.open, path: PAINTED_CHEST.openPath },
  ];
  if (BUS_ART_READY && !paintedBusAsked && !paintedBusLoaded(scene))
    list.push({ ...PAINTED_BUS_ART.body }, { ...PAINTED_BUS_ART.wheel });
  paintedBusAsked = true;
  return list;
}

/** Bakes the overlay's drawn pictures (does nothing for those already made). */
export function bakeBusArt(scene: Phaser.Scene, radius: number): void {
  const w = BUS.width;
  const h = BUS.height;
  bakeGraphicsRect(scene, BUS_ART.bus, w / 2 + OUTLINE, h / 2 + WHEEL_RADIUS + OUTLINE, (g) => {
    const top = -h / 2;
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-w / 2 - OUTLINE, top - OUTLINE, w + OUTLINE * 2, h + OUTLINE * 2, 26);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(-w / 2, top, w, h, 22);
    g.fillStyle(COLOUR.grannyPink, 1);
    g.fillRect(-w / 2, top + h * 0.56, w, h * 0.14);
    for (let i = 0; i < 3; i++) {
      const x = -w / 2 + 14 + i * ((w - 28) / 3);
      g.fillStyle(COLOUR.ink, 1);
      g.fillRoundedRect(x, top + 12, (w - 28) / 3 - 8, h * 0.36, 8);
      g.fillStyle(0xcfeaf7, 1);
      g.fillRoundedRect(x + 3, top + 15, (w - 28) / 3 - 14, h * 0.36 - 6, 6);
    }
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(w / 2 - 10, top + h * 0.8, 6);
    for (const x of [-w / 2 + 38, w / 2 - 38]) {
      g.fillStyle(COLOUR.ink, 1);
      g.fillCircle(x, h / 2, WHEEL_RADIUS);
      g.fillStyle(COLOUR.cloud, 1);
      g.fillCircle(x, h / 2, WHEEL_RADIUS * 0.45);
    }
  });
  bakeGraphics(scene, BUS_ART.dot, STRIP.dotRadius + 1, (g) => {
    g.fillStyle(COLOUR.softSlate, 0.75);
    g.fillCircle(0, 0, STRIP.dotRadius);
  });
  bakeGraphics(scene, `${BUS_ART.ringGold}-${radius}`, radius + STRIP.ringStroke * 2, (g) => {
    g.lineStyle(STRIP.ringStroke + OUTLINE, COLOUR.ink, 1);
    g.strokeCircle(0, 0, radius + STRIP.ringStroke / 2);
    g.lineStyle(STRIP.ringStroke, COLOUR.sunnyGold, 1);
    g.strokeCircle(0, 0, radius + STRIP.ringStroke / 2);
  });
  bakeGraphics(scene, BUS_ART.tick, TICK_RADIUS + OUTLINE, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, TICK_RADIUS + 3);
    g.fillStyle(COLOUR.mintGreen, 1);
    g.fillCircle(0, 0, TICK_RADIUS);
    drawTickIcon(g, TICK_RADIUS, COLOUR.cloud);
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

/**
 * A round picture of place `placeId`, `radius` px, with an Ink rim: its small painting cut to a
 * circle (made once into a canvas texture), or a plain disc in its colour when that is not loaded.
 */
export function roundThumbKey(scene: Phaser.Scene, placeId: string, radius: number): string {
  const key = `tour-bus-thumb-${placeId}-${radius}`;
  if (scene.textures.exists(key)) return key;
  const size = Math.ceil((radius + OUTLINE) * 2 * RENDER_SCALE);
  const canvas = scene.textures.createCanvas(key, size, size);
  if (!canvas) return key;
  const ctx = canvas.getContext();
  const c = size / 2;
  const r = radius * RENDER_SCALE;
  ctx.fillStyle = COLOUR_HEX.ink;
  ctx.beginPath();
  ctx.arc(c, c, r + OUTLINE * RENDER_SCALE, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.clip();
  const thumb = worldThumbKey(scene, placeId);
  if (thumb) {
    const source = scene.textures.get(thumb).getSourceImage() as CanvasImageSource & {
      width: number;
      height: number;
    };
    const side = Math.min(source.width, source.height);
    ctx.drawImage(
      source,
      (source.width - side) / 2,
      (source.height - side) / 2,
      side,
      side,
      c - r,
      c - r,
      r * 2,
      r * 2,
    );
  } else {
    const fill = standInTileFill(placeId) ?? COLOUR.softSlate;
    ctx.fillStyle = `#${fill.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.restore();
  canvas.refresh();
  return key;
}
