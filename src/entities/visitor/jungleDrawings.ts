/**
 * Stand-in drawings for the Jungle's six visitors (see visitorDrawings.ts),
 * facing right around the origin. All six are painted, so these are seen only
 * if a picture has not arrived when its visitor comes on: simple on purpose.
 */

import { COLOUR } from '../../utils/colour';
import { blobs, inked, THIN, type Gfx } from './drawKit';

const FUR = 0xcc8844;

/** A huge green leaf with a pale midrib. */
export function drawJungleLeaf(g: Gfx): void {
  inked(g, COLOUR.mintGreen);
  g.fillEllipse(0, 0, 190, 120);
  g.strokeEllipse(0, 0, 190, 120);
  g.lineStyle(THIN + 1, COLOUR.cloud, 1);
  g.lineBetween(-84, 16, 84, -16);
  for (const x of [-48, -12, 24, 58]) g.lineBetween(x, 9 - x * 0.19, x + 16, -30 - x * 0.19);
}

/** A curtain of hanging vines with pink flowers. */
export function drawVineCurtain(g: Gfx): void {
  g.fillStyle(COLOUR.mintGreen, 0.3);
  g.fillRoundedRect(-92, -58, 184, 116, 16);
  g.lineStyle(THIN + 3, COLOUR.ink, 1);
  for (const x of [-72, -36, 0, 36, 72]) g.lineBetween(x, -58, x, 52 - Math.abs(x) * 0.3);
  g.lineStyle(THIN + 1, COLOUR.mintGreen, 1);
  for (const x of [-72, -36, 0, 36, 72]) g.lineBetween(x, -58, x, 52 - Math.abs(x) * 0.3);
  blobs(
    g,
    [
      [-72, -10, 8],
      [-36, 24, 8],
      [0, -26, 8],
      [36, 10, 8],
      [72, -20, 8],
    ],
    COLOUR.grannyPink,
  );
}

/** A round monkey with a curled tail and big ears. */
export function drawMonkey(g: Gfx, leaving: boolean): void {
  g.lineStyle(THIN + 3, COLOUR.ink, 1);
  if (!leaving) g.strokeCircle(-30, -34, 12);
  blobs(
    g,
    [
      [-22, -28, 9],
      [22, -28, 9],
    ],
    FUR,
  );
  blobs(
    g,
    [
      [0, 12, 24],
      [0, -20, 20],
    ],
    FUR,
  );
  g.fillStyle(COLOUR.cloud, 1);
  g.fillEllipse(0, -16, 24, 20);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(-5, -20, 2.5);
  g.fillCircle(5, -20, 2.5);
  blobs(g, [[26, 8, 8]], COLOUR.sunnyGold);
}

/** A black toucan with a white bib and a huge orange beak. */
export function drawToucan(g: Gfx, leaving: boolean): void {
  g.lineStyle(THIN + 1, COLOUR.waterBlue, 1);
  if (!leaving) {
    g.lineBetween(-6, 24, -6, 36);
    g.lineBetween(8, 24, 8, 36);
  }
  inked(g, COLOUR.ink);
  g.fillEllipse(-4, 4, 54, 52);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillEllipse(6, -6, 26, 30);
  inked(g, COLOUR.heatOrange);
  g.fillEllipse(40, -14, 52, 20);
  g.strokeEllipse(40, -14, 52, 20);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(8, -18, 5);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(9, -18, 2.5);
  blobs(g, [[60, -14, 7]], COLOUR.sunnyGold);
}

/** A bunch of three yellow bananas in a glow. */
export function drawBananas(g: Gfx): void {
  g.fillStyle(COLOUR.sunnyGold, 0.28);
  g.fillCircle(0, 0, 58);
  inked(g, COLOUR.sunnyGold);
  for (const tilt of [-14, 0, 14]) {
    g.fillEllipse(tilt * 0.8, tilt, 92, 24);
    g.strokeEllipse(tilt * 0.8, tilt, 92, 24);
  }
  g.fillStyle(FUR, 1);
  g.fillRoundedRect(-52, -8, 12, 16, 3);
}

/** A small golden idol with a smiling face. */
export function drawGoldenIdol(g: Gfx): void {
  g.fillStyle(COLOUR.sunnyGold, 0.28);
  g.fillCircle(0, 0, 60);
  inked(g, COLOUR.sunnyGold);
  g.fillRoundedRect(-30, -4, 60, 52, 14);
  g.strokeRoundedRect(-30, -4, 60, 52, 14);
  g.fillRoundedRect(-28, -50, 56, 50, 12);
  g.strokeRoundedRect(-28, -50, 56, 50, 12);
  g.lineStyle(THIN + 1, COLOUR.ink, 1);
  g.lineBetween(-14, -30, -6, -30);
  g.lineBetween(6, -30, 14, -30);
  g.beginPath();
  g.arc(0, -22, 12, 0.2, Math.PI - 0.2);
  g.strokePath();
}
