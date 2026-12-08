/**
 * The Dry-lings' drawn parts, baked once into textures (nothing on screen during a show is a live
 * Graphics object): one piece of the health ring, Sir Blowdry's warm cone and the faint disc that
 * shows how far his air reaches.
 */

import type Phaser from 'phaser';

import { HEALTH_RING } from '../../entities/dryling/dryling.data';
import { bakeGraphics, bakeGraphicsRect } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';

export const DRYLING_ART = {
  ring: 'dryling-ring-piece',
  cone: 'dryling-cone',
  heat: 'dryling-heat',
} as const;

/** The radius the ring piece is drawn at; the ring is scaled to fit its Dry-ling. */
export const RING_BASE_RADIUS = 60;
/** The cone is drawn this long and this wide (half), px; it is scaled to the reach. */
export const CONE_BASE = { length: 200, halfWidth: 92 } as const;
/** The heat disc's radius when drawn, px. */
export const HEAT_BASE_RADIUS = 100;

const RING_OUTLINE = 4;
const PIECE_GAP_SHARE = 0.18;
const CONE_ALPHAS = [0.3, 0.34, 0.4] as const;
const HEAT_ALPHAS = [0.07, 0.07, 0.07, 0.07] as const;
/** Warm air: a Heat Orange wash with a paler core. */
const WARM = COLOUR.heatOrange;
const WARM_CORE = 0xffd9a0;

/** Bakes the three pictures (does nothing for any already baked). */
export function bakeDrylingArt(scene: Phaser.Scene): void {
  const half = RING_BASE_RADIUS + HEALTH_RING.thickness + RING_OUTLINE;
  bakeGraphics(scene, DRYLING_ART.ring, half, (g) => {
    const span = ((Math.PI * 2) / HEALTH_RING.pieces) * (1 - PIECE_GAP_SHARE);
    const draw = (width: number, colour: number): void => {
      g.lineStyle(width, colour, 1);
      g.beginPath();
      g.arc(0, 0, RING_BASE_RADIUS, -span / 2, span / 2);
      g.strokePath();
    };
    draw(HEALTH_RING.thickness + RING_OUTLINE * 2, COLOUR.ink);
    draw(HEALTH_RING.thickness, COLOUR.sunnyGold);
  });
  bakeGraphicsRect(scene, DRYLING_ART.cone, CONE_BASE.length / 2, CONE_BASE.halfWidth, (g) => {
    // Three nested triangles, the apex at the left edge: a cone of warm air widening to the right.
    CONE_ALPHAS.forEach((alpha, i) => {
      const share = 1 - i * 0.28;
      g.fillStyle(i === CONE_ALPHAS.length - 1 ? WARM_CORE : WARM, alpha);
      g.fillTriangle(
        -CONE_BASE.length / 2,
        0,
        CONE_BASE.length / 2,
        -CONE_BASE.halfWidth * share,
        CONE_BASE.length / 2,
        CONE_BASE.halfWidth * share,
      );
    });
  });
  bakeGraphics(scene, DRYLING_ART.heat, HEAT_BASE_RADIUS, (g) => {
    HEAT_ALPHAS.forEach((alpha, i) => {
      g.fillStyle(WARM, alpha);
      g.fillCircle(0, 0, HEAT_BASE_RADIUS * (1 - i * 0.18));
    });
  });
}

/** Takes the baked parts away again with the scene's end. */
export function removeDrylingArt(scene: Phaser.Scene): void {
  for (const key of Object.values(DRYLING_ART)) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }
}
