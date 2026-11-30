/** The mark in a venue tile's corner: every star won here (a tick), or stars still to win (a gold dot). */

import type Phaser from 'phaser';

import { COLOUR } from '../utils/colour';

const TICK_RADIUS = 14;
const TICK_STROKE_PX = 4;
const DOT_RADIUS = 8;
const BADGE_OUTLINE_PX = 3;

/** The corner mark: a mint disc with a tick (every star won here), or a small gold dot (stars still to win). */
export function buildTileBadge(
  scene: Phaser.Scene,
  kind: 'tick' | 'dot',
  x: number,
  y: number,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y });
  if (kind === 'dot') {
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, DOT_RADIUS);
    g.lineStyle(BADGE_OUTLINE_PX, COLOUR.ink, 1);
    g.strokeCircle(0, 0, DOT_RADIUS);
    return g;
  }
  g.fillStyle(COLOUR.mintGreen, 1);
  g.fillCircle(0, 0, TICK_RADIUS);
  g.lineStyle(BADGE_OUTLINE_PX, COLOUR.ink, 1);
  g.strokeCircle(0, 0, TICK_RADIUS);
  g.lineStyle(TICK_STROKE_PX, COLOUR.ink, 1);
  g.beginPath();
  g.moveTo(-TICK_RADIUS * 0.45, 0);
  g.lineTo(-TICK_RADIUS * 0.1, TICK_RADIUS * 0.38);
  g.lineTo(TICK_RADIUS * 0.5, -TICK_RADIUS * 0.35);
  g.strokePath();
  return g;
}
