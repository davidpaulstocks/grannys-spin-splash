/**
 * A water paint drawn as a droplet filled with its colour (a banded droplet for a rainbow), baked
 * once per paint and size. This replaced the round rainbow-striped pot the owner could not read as
 * water (2026-12-18).
 */

import type Phaser from 'phaser';

import { paintById } from '../../entities/waterParticle/paintLook';
import type { PaintDef } from '../../entities/waterParticle/paints.data';
import { bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { bandEdges, clipBand, dropPolygon, DROP_TIP_RADII } from './paintDropRules';

const OUTLINE_SHARE = 0.12;
const SHINE_SHARE = 0.28;
const KEY = 'paint-drop|';

/** The colours a paint is drawn in, top to bottom (the plain paint is the blaster's own water blue). */
export function dropColours(paint: PaintDef): number[] {
  return paint.colours.length > 0 ? [...paint.colours] : [COLOUR.waterBlue];
}

/** The droplet's whole height for a round part of radius `r`. */
export function dropHeight(r: number): number {
  return r * (1 + DROP_TIP_RADII);
}

/** Bakes the droplet of paint `id` with a round part of radius `r`; returns the texture key (the picture is centred on the round part). */
export function dropKey(scene: Phaser.Scene, id: string, r: number): string {
  const paint = paintById(id);
  const key = `${KEY}${paint.id}|${r}`;
  const reach = r * (DROP_TIP_RADII + 0.2);
  bakeGraphics(scene, key, reach, (g) => {
    const outline = r * OUTLINE_SHARE;
    const body = dropPolygon(r);
    g.fillStyle(COLOUR.ink, 1);
    g.fillPoints(dropPolygon(r + outline), true);
    g.fillStyle(COLOUR.cloud, 1).fillPoints(body, true);
    const colours = dropColours(paint);
    bandEdges(r, colours.length).forEach(([y0, y1], i) => {
      const part = clipBand(body, y0, y1);
      if (part.length < 3) return;
      g.fillStyle(colours[i] as number, 1).fillPoints(part, true);
    });
    g.fillStyle(0xffffff, 0.8).fillCircle(-r * 0.4, r * 0.1, r * SHINE_SHARE * 0.5);
  });
  return key;
}
