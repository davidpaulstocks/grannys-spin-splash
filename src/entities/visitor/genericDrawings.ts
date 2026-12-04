/**
 * One drawn stand-in for each kind of visitor, for the worlds after the
 * Castle. Every visitor of those worlds is painted, so a stand-in is seen
 * only if a picture has not arrived when its visitor comes on: a plain
 * shape that still says what to do (a wide cloth blocks, a round creature
 * with a coin steals, a gold star is a treat).
 */

import { COLOUR } from '../../utils/colour';
import { blobs, inked, type Gfx } from './drawKit';
import type { VisitorKind } from './visitor.types';

/** A wide cloth with a stripe. */
function drawBlocker(g: Gfx): void {
  inked(g, COLOUR.waterBlue);
  g.fillRoundedRect(-90, -56, 180, 112, 20);
  g.strokeRoundedRect(-90, -56, 180, 112, 20);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillRect(-84, -10, 168, 20);
}

/** A round creature with two eyes, holding a gold coin. */
function drawThief(g: Gfx, leaving: boolean): void {
  blobs(
    g,
    [
      [0, 12, 26],
      [0, -20, 20],
    ],
    COLOUR.softSlate,
  );
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(-7, -22, 5);
  g.fillCircle(7, -22, 5);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(-7, -22, 2.5);
  g.fillCircle(7, -22, 2.5);
  if (!leaving) blobs(g, [[24, 10, 9]], COLOUR.sunnyGold);
}

/** A gold disc in a glow. */
function drawTreat(g: Gfx): void {
  g.fillStyle(COLOUR.sunnyGold, 0.28);
  g.fillCircle(0, 0, 58);
  blobs(g, [[0, 0, 34]], COLOUR.sunnyGold);
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(-10, -12, 8);
}

/** Draws the stand-in for a visitor of `kind` around the origin. */
export function drawStandIn(g: Gfx, kind: VisitorKind, leaving: boolean): void {
  if (kind === 'blocker') drawBlocker(g);
  else if (kind === 'sitter') drawThief(g, leaving);
  else drawTreat(g);
}
