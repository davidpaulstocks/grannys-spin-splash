/**
 * The literal power badges (`levelLiteral.data.ts`), each baked once: an Ink outline, a gold ring and a
 * Cloud face (never the old blue disc), and on it a picture of what the power does to the throw:
 * size, a small water bomb and a big one with a gold plus; reload, a catapult with a lightning bolt
 * firing two bombs one after the other; pierce, a bomb's trail running through two creatures; ricochet,
 * a bomb bouncing off a wall onto a creature; reach, a splash running out to three creatures.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import type { LevelGift } from './level.data';
import { bolt, bomb, burst, catapult, creature, plus, streaks, trail } from './levelLiteralDraw';

type G = Phaser.GameObjects.Graphics;

function size(g: G, f: number): void {
  bomb(g, -f * 0.54, f * 0.26, f * 0.19, 0.6);
  bomb(g, f * 0.06, -f * 0.06, f * 0.46);
  plus(g, f * 0.56, -f * 0.52, f * 0.44);
}

function reload(g: G, f: number): void {
  catapult(g, -f * 0.4, f * 0.74, f * 1.08);
  streaks(g, f * 0.0, -f * 0.36, f * 0.22, f * 0.1);
  bomb(g, f * 0.1, -f * 0.36, f * 0.2);
  streaks(g, f * 0.44, -f * 0.36, f * 0.18, f * 0.1);
  bomb(g, f * 0.54, -f * 0.36, f * 0.2);
  bolt(g, f * 0.34, f * 0.34, f * 0.72);
}

function pierce(g: G, f: number): void {
  const y = f * 0.08;
  creature(g, -f * 0.42, y, f * 0.28, true);
  creature(g, f * 0.14, y, f * 0.28, true);
  trail(g, -f * 0.86, y, f * 0.44, y, 8, f * 0.085);
  burst(g, -f * 0.42, y - f * 0.42, f * 0.16);
  burst(g, f * 0.14, y - f * 0.42, f * 0.16);
  bomb(g, f * 0.66, y, f * 0.2);
}

function ricochet(g: G, f: number): void {
  g.fillStyle(COLOUR.ink, 1);
  g.fillRoundedRect(f * 0.52, -f * 0.58, f * 0.24, f * 1.16, f * 0.08);
  g.fillStyle(COLOUR.softSlate, 1);
  g.fillRoundedRect(f * 0.56, -f * 0.54, f * 0.16, f * 1.08, f * 0.06);
  trail(g, -f * 0.5, f * 0.36, f * 0.42, -f * 0.02, 5, f * 0.075);
  trail(g, f * 0.42, -f * 0.02, -f * 0.1, -f * 0.4, 4, f * 0.075);
  creature(g, -f * 0.34, -f * 0.46, f * 0.26, true);
  burst(g, f * 0.46, -f * 0.02, f * 0.2);
  bomb(g, -f * 0.56, f * 0.42, f * 0.22);
}

function reach(g: G, f: number): void {
  const d = f * 0.58;
  const spots = [-90, 30, 150].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d + f * 0.06 };
  });
  g.lineStyle(Math.max(2, f * 0.05), COLOUR.waterBlue, 0.6);
  g.strokeCircle(0, f * 0.06, d);
  for (const s of spots) trail(g, 0, f * 0.06, s.x * 0.66, s.y * 0.66 + f * 0.02, 3, f * 0.07);
  for (const s of spots) creature(g, s.x, s.y, f * 0.21, true);
  burst(g, 0, f * 0.06, f * 0.32);
  bomb(g, 0, f * 0.06, f * 0.17);
}

const PICTURE: Record<LevelGift, (g: G, f: number) => void> = {
  size,
  reload,
  pierce,
  ricochet,
  reach,
};

/** The literal badge for `gift`, radius `r`. */
export function literalKey(scene: Phaser.Scene, gift: LevelGift, r: number): string {
  const key = `lvl_lit_${gift}_${Math.round(r)}`;
  bakeGraphics(scene, key, r + 1, (g) => {
    const ink = Math.max(2.5, r * 0.06);
    const ring = Math.max(3, r * 0.09);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, r);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, r - ink);
    g.fillStyle(COLOUR.cloud, 0.55);
    g.fillEllipse(0, -r * 0.62, r * 1.1, r * 0.22);
    const face = r - ink - ring;
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, face + ink * 0.6);
    g.fillStyle(shade(COLOUR.cloud, 0.9), 1);
    g.fillCircle(0, 0, face);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, -face * 0.06, face * 0.94);
    PICTURE[gift](g, face);
  });
  return key;
}
