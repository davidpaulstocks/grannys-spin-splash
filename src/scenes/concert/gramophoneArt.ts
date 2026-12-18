/** The baked pictures of the rewarded placements (nothing here is drawn live). */

import type Phaser from 'phaser';

import { drawClapperIcon } from '../../ui/icons';
import { bakeGraphics, bakeGraphicsRect, textureIsLive } from '../../utils/bake';
import { COLOUR, shade } from '../../utils/colour';
import { CARD_HEIGHT, CARD_RADIUS, CARD_WIDTH, GRAMOPHONE_SIZE, RING_PAD } from './gramophone.data';

export const GRAMOPHONE_KEY = 'concert-gramophone';
export const CARD_KEY = 'concert-gramophone-card';
export const CHIP_KEY = 'concert-chip-plate';
export const CLAPPER_KEY = 'concert-chip-clapper';
const OUTLINE = 5;
const LIP = 7;

/** A golden gramophone: a box, a turning disc on it, a flared horn and a gleam. */
export function ensureGramophone(scene: Phaser.Scene): void {
  if (textureIsLive(scene, GRAMOPHONE_KEY)) return;
  const s = GRAMOPHONE_SIZE;
  const gold = COLOUR.sunnyGold;
  const dark = shade(gold, 0.7);
  bakeGraphics(scene, GRAMOPHONE_KEY, s * 0.62, (g) => {
    g.lineStyle(OUTLINE, COLOUR.ink, 1);
    // The horn: a flared triangle rising to the upper left, with its wide mouth.
    g.fillStyle(dark, 1).fillTriangle(
      s * 0.06,
      -s * 0.5,
      s * 0.16,
      -s * 0.02,
      -s * 0.28,
      -s * 0.12,
    );
    g.fillStyle(gold, 1);
    g.fillEllipse(-s * 0.32, -s * 0.34, s * 0.34, s * 0.5);
    g.strokeEllipse(-s * 0.32, -s * 0.34, s * 0.34, s * 0.5);
    g.fillStyle(COLOUR.ink, 1).fillEllipse(-s * 0.32, -s * 0.34, s * 0.18, s * 0.34);
    // The box.
    g.fillStyle(dark, 1).fillRoundedRect(-s * 0.46, s * 0.1 + LIP, s * 0.92, s * 0.34, 14);
    g.fillStyle(gold, 1).fillRoundedRect(-s * 0.46, s * 0.1, s * 0.92, s * 0.34, 14);
    g.strokeRoundedRect(-s * 0.46, s * 0.1, s * 0.92, s * 0.34, 14);
    // The record on top.
    g.fillStyle(COLOUR.ink, 1).fillEllipse(s * 0.1, s * 0.1, s * 0.62, s * 0.16);
    g.fillStyle(COLOUR.heatOrange, 1).fillEllipse(s * 0.1, s * 0.1, s * 0.16, s * 0.05);
    g.fillStyle(0xffffff, 0.5).fillEllipse(-s * 0.36, s * 0.2, s * 0.2, s * 0.06);
  });
}

/** The offer card's plate. */
export function ensureCard(scene: Phaser.Scene): void {
  if (textureIsLive(scene, CARD_KEY)) return;
  bakeGraphicsRect(scene, CARD_KEY, CARD_WIDTH / 2 + 4, CARD_HEIGHT / 2 + LIP + 4, (g) => {
    const x = -CARD_WIDTH / 2;
    const y = -CARD_HEIGHT / 2;
    g.fillStyle(COLOUR.ink, 0.25).fillRoundedRect(
      x,
      y + LIP + 6,
      CARD_WIDTH,
      CARD_HEIGHT,
      CARD_RADIUS,
    );
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(x, y, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS);
    g.lineStyle(OUTLINE, COLOUR.ink, 1).strokeRoundedRect(
      x,
      y,
      CARD_WIDTH,
      CARD_HEIGHT,
      CARD_RADIUS,
    );
  });
}

/** The "next one now" chip: a gold plate and a clapperboard, both baked. */
export function ensureChip(scene: Phaser.Scene, size: number, iconRadius: number): void {
  const key = `${CHIP_KEY}|${Math.round(size)}`;
  if (!textureIsLive(scene, key)) {
    bakeGraphicsRect(scene, key, size / 2 + 2, size / 2 + LIP + 2, (g) => {
      const x = -size / 2;
      const y = -size / 2;
      g.fillStyle(shade(COLOUR.sunnyGold, 0.74), 1).fillRoundedRect(x, y + LIP, size, size, 24);
      g.fillStyle(COLOUR.sunnyGold, 1).fillRoundedRect(x, y, size, size, 24);
      g.lineStyle(OUTLINE, COLOUR.ink, 1).strokeRoundedRect(x, y, size, size, 24);
    });
  }
  if (!textureIsLive(scene, CLAPPER_KEY)) {
    bakeGraphics(scene, CLAPPER_KEY, iconRadius + 4, (g) =>
      drawClapperIcon(g, iconRadius, COLOUR.ink),
    );
  }
}

/** The ring around the bank counter while coins are doubled (a pill, baked at `width` by `height`). */
export function ensureRing(scene: Phaser.Scene, width: number, height: number): string {
  const key = `concert-double-ring|${Math.round(width)}x${Math.round(height)}`;
  if (textureIsLive(scene, key)) return key;
  const w = width + RING_PAD * 2;
  const h = height + RING_PAD * 2;
  bakeGraphicsRect(scene, key, w / 2 + 4, h / 2 + 4, (g) => {
    g.lineStyle(OUTLINE + 2, COLOUR.sunnyGold, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(2, COLOUR.ink, 1).strokeRoundedRect(
      -w / 2 - 4,
      -h / 2 - 4,
      w + 8,
      h + 8,
      h / 2 + 4,
    );
  });
  return key;
}
