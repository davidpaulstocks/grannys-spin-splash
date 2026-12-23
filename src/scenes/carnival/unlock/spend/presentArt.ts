/**
 * The present's pictures, baked once in code: the box's body and lid in Cloud with an Ink outline,
 * the ribbon on each, the bow and the paper shards in white with an Ink outline (tinted with the
 * tier's colour), and the label the launcher's picture sits on. Drawn at `BOX_W` wide; shown scaled.
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR, shade } from '../../../../utils/colour';

export const PRESENT_ART = {
  body: 'present-body',
  bodyRibbon: 'present-body-ribbon',
  lid: 'present-lid',
  lidRibbon: 'present-lid-ribbon',
  bow: 'present-bow',
  label: 'present-label',
  shard: 'present-shard',
} as const;

/** The body's drawn size; the lid is wider and short; the label sits on the body's front. */
export const BOX_W = 200;
export const BOX_H = 136;
export const LID_W = 220;
export const LID_H = 42;
export const LABEL_W = 104;
export const LABEL_H = 80;
const RIBBON_W = 34;
const INK = 6;

/** Bakes every picture of the present (idempotent). */
export function bakePresentArt(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, PRESENT_ART.body, BOX_W / 2 + INK, BOX_H / 2 + INK, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -BOX_W / 2 - 3,
      -BOX_H / 2 - 3,
      BOX_W + 6,
      BOX_H + 6,
      12,
    );
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(
      -BOX_W / 2 + 3,
      -BOX_H / 2 + 3,
      BOX_W - 6,
      BOX_H - 6,
      8,
    );
    g.fillStyle(shade(COLOUR.cloud, 0.86), 1).fillRect(
      -BOX_W / 2 + 3,
      BOX_H / 2 - 26,
      BOX_W - 6,
      20,
    );
    g.fillStyle(0xffffff, 0.7).fillRect(-BOX_W / 2 + 12, -BOX_H / 2 + 10, 10, BOX_H - 44);
  });
  bakeGraphicsRect(scene, PRESENT_ART.bodyRibbon, RIBBON_W / 2 + INK, BOX_H / 2 + INK, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRect(-RIBBON_W / 2 - 3, -BOX_H / 2, RIBBON_W + 6, BOX_H);
    g.fillStyle(0xffffff, 1).fillRect(-RIBBON_W / 2 + 2, -BOX_H / 2 + 3, RIBBON_W - 4, BOX_H - 6);
  });
  bakeGraphicsRect(scene, PRESENT_ART.lid, LID_W / 2 + INK, LID_H / 2 + INK, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -LID_W / 2 - 3,
      -LID_H / 2 - 3,
      LID_W + 6,
      LID_H + 6,
      10,
    );
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(
      -LID_W / 2 + 3,
      -LID_H / 2 + 3,
      LID_W - 6,
      LID_H - 6,
      7,
    );
    g.fillStyle(0xffffff, 0.7).fillRect(-LID_W / 2 + 12, -LID_H / 2 + 8, LID_W - 24, 6);
  });
  bakeGraphicsRect(scene, PRESENT_ART.lidRibbon, RIBBON_W / 2 + INK, LID_H / 2 + INK, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRect(-RIBBON_W / 2 - 3, -LID_H / 2, RIBBON_W + 6, LID_H);
    g.fillStyle(0xffffff, 1).fillRect(-RIBBON_W / 2 + 2, -LID_H / 2 + 3, RIBBON_W - 4, LID_H - 6);
  });
  bakeGraphicsRect(scene, PRESENT_ART.bow, 64, 40, (g) => {
    const loop = (dx: number, grow: number): void => {
      g.fillEllipse(dx, 0, 58 + grow, 40 + grow);
    };
    g.fillStyle(COLOUR.ink, 1);
    loop(-28, 10);
    loop(28, 10);
    g.fillTriangle(-14, 6, -40, 38, -22, 38);
    g.fillTriangle(14, 6, 40, 38, 22, 38);
    g.fillCircle(0, 4, 19);
    g.fillStyle(0xffffff, 1);
    loop(-28, 0);
    loop(28, 0);
    g.fillTriangle(-14, 8, -36, 34, -24, 34);
    g.fillTriangle(14, 8, 36, 34, 24, 34);
    g.fillStyle(shade(0xffffff, 0.78), 1).fillEllipse(-26, 4, 26, 16).fillEllipse(26, 4, 26, 16);
    g.fillStyle(0xffffff, 1).fillCircle(0, 4, 13);
  });
  bakeGraphicsRect(scene, PRESENT_ART.label, LABEL_W / 2 + INK, LABEL_H / 2 + INK, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -LABEL_W / 2 - 3,
      -LABEL_H / 2 - 3,
      LABEL_W + 6,
      LABEL_H + 6,
      14,
    );
    g.fillStyle(0xffffff, 1).fillRoundedRect(
      -LABEL_W / 2 + 2,
      -LABEL_H / 2 + 2,
      LABEL_W - 4,
      LABEL_H - 4,
      11,
    );
  });
  bakeGraphicsRect(scene, PRESENT_ART.shard, 22, 18, (g) => {
    const pts = [
      { x: -18, y: 14 },
      { x: 4, y: -14 },
      { x: 18, y: 10 },
    ];
    g.lineStyle(5, COLOUR.ink, 1).strokePoints(pts, true);
    g.fillStyle(0xffffff, 1).fillPoints(pts, true);
  });
}
