/**
 * Stand-in drawings for the Castle's six visitors (see visitorDrawings.ts),
 * facing right around the origin. All six are painted, so these are seen only
 * if a picture has not arrived when its visitor comes on: simple on purpose.
 */

import { COLOUR } from '../../utils/colour';
import { blobs, inked, THIN, type Gfx } from './drawKit';

const DRAGON_GREEN = COLOUR.mintGreen;

/** A pink and gold banner hanging from a rod, with a pointed foot. */
export function drawRoyalBanner(g: Gfx): void {
  inked(g, COLOUR.grannyPink);
  g.fillRoundedRect(-56, -70, 112, 120, 8);
  g.strokeRoundedRect(-56, -70, 112, 120, 8);
  g.fillTriangle(-56, 46, 56, 46, 0, 84);
  g.fillStyle(COLOUR.sunnyGold, 1);
  g.fillRect(-36, -66, 10, 112);
  g.fillRect(26, -66, 10, 112);
  inked(g, COLOUR.softSlate);
  g.fillRoundedRect(-78, -82, 156, 14, 7);
  g.strokeRoundedRect(-78, -82, 156, 14, 7);
}

/** A round blue shield with a gold rim and a gold boss. */
export function drawKnightShield(g: Gfx): void {
  inked(g, COLOUR.sunnyGold);
  g.fillCircle(0, 0, 78);
  g.strokeCircle(0, 0, 78);
  inked(g, COLOUR.waterBlue);
  g.fillCircle(0, 0, 62);
  g.strokeCircle(0, 0, 62);
  blobs(g, [[0, 0, 22]], COLOUR.sunnyGold);
}

/** A round green dragon with two small wings, clutching a coin. */
export function drawBabyDragon(g: Gfx, leaving: boolean): void {
  inked(g, DRAGON_GREEN);
  if (!leaving) {
    g.fillTriangle(-18, 0, -56, -22, -40, 16);
    g.fillTriangle(18, 0, 56, -22, 40, 16);
  }
  blobs(
    g,
    [
      [0, 14, 24],
      [0, -20, 20],
    ],
    DRAGON_GREEN,
  );
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(-6, -22, 2.5);
  g.fillCircle(6, -22, 2.5);
  blobs(g, [[0, 14, 9]], COLOUR.sunnyGold);
}

/** A dark raven with a grey beak holding a coin. */
export function drawRaven(g: Gfx, leaving: boolean): void {
  g.lineStyle(THIN + 1, COLOUR.softSlate, 1);
  if (!leaving) {
    g.lineBetween(-6, 26, -6, 38);
    g.lineBetween(8, 26, 8, 38);
  }
  inked(g, COLOUR.ink);
  g.fillEllipse(-6, 6, 60, 50);
  g.fillCircle(14, -18, 18);
  inked(g, COLOUR.softSlate);
  g.fillTriangle(28, -24, 28, -12, 50, -18);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(16, -22, 4);
  blobs(g, [[54, -18, 7]], COLOUR.sunnyGold);
}

/** A golden crown with three points and a pink jewel, in a glow. */
export function drawCrown(g: Gfx): void {
  g.fillStyle(COLOUR.sunnyGold, 0.28);
  g.fillCircle(0, 0, 60);
  inked(g, COLOUR.sunnyGold);
  for (const x of [-34, 0, 34]) g.fillTriangle(x - 18, 10, x + 18, 10, x, -40 + Math.abs(x) * 0.3);
  g.fillRoundedRect(-52, 6, 104, 30, 8);
  g.strokeRoundedRect(-52, 6, 104, 30, 8);
  blobs(g, [[0, 20, 8]], COLOUR.grannyPink);
}

/** A golden key with a round bow and two teeth, in a glow. */
export function drawGoldenKey(g: Gfx): void {
  g.fillStyle(COLOUR.sunnyGold, 0.28);
  g.fillCircle(0, 0, 60);
  inked(g, COLOUR.sunnyGold);
  g.fillRoundedRect(-44, -6, 70, 12, 6);
  g.strokeRoundedRect(-44, -6, 70, 12, 6);
  g.fillRect(-40, 4, 10, 16);
  g.fillRect(-22, 4, 10, 12);
  g.fillCircle(38, 0, 22);
  g.strokeCircle(38, 0, 22);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(38, 0, 9);
}
