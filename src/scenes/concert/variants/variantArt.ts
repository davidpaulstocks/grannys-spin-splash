/** The variants' pictures, each baked once: a backing ring in the variant's colour and a small badge. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import {
  BADGE_SIZE_PX,
  RING_ALPHA,
  RING_MARGIN_PX,
  RING_WIDTH_PX,
  VARIANT_LOOK,
  type VariantKind,
} from './variant.data';

/** Texture key of a variant's ring around a spinner of radius `r`. */
export function ringKey(kind: VariantKind, r: number): string {
  return `variant-ring|${kind}|${r.toFixed(1)}`;
}

/** Texture key of a variant's badge. */
export function badgeKey(kind: VariantKind): string {
  return `variant-badge|${kind}`;
}

const STAR_POINTS = 5;
const STAR_INNER = 0.45;

/** Draws a star of outer radius `r` at the origin. */
function star(g: Phaser.GameObjects.Graphics, r: number): void {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < STAR_POINTS * 2; i++) {
    const radius = i % 2 === 0 ? r : r * STAR_INNER;
    const angle = (Math.PI * i) / STAR_POINTS - Math.PI / 2;
    points.push({ x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
  }
  g.fillPoints(points, true);
}

/** Bakes the ring and the badge for `kind` at spinner radius `r` if the scene lacks them. */
export function bakeVariantArt(scene: Phaser.Scene, kind: VariantKind, r: number): void {
  const look = VARIANT_LOOK[kind];
  const ringR = r + RING_MARGIN_PX;
  bakeGraphics(scene, ringKey(kind, r), ringR + RING_WIDTH_PX, (g) => {
    g.fillStyle(look.ring, 0.22);
    g.fillCircle(0, 0, ringR);
    g.lineStyle(RING_WIDTH_PX, look.ring, RING_ALPHA);
    g.strokeCircle(0, 0, ringR);
  });
  bakeGraphics(scene, badgeKey(kind), BADGE_SIZE_PX / 2 + 2, (g) => {
    const half = BADGE_SIZE_PX / 2;
    g.fillStyle(look.badge, 1);
    g.fillCircle(0, 0, half);
    g.lineStyle(2, COLOUR.ink, 1);
    g.strokeCircle(0, 0, half);
    g.fillStyle(0xffffff, 1);
    if (kind === 'wet') {
      g.fillCircle(0, 2, half * 0.38);
      g.fillTriangle(-half * 0.34, 0, half * 0.34, 0, 0, -half * 0.62);
    } else star(g, half * 0.62);
  });
}
