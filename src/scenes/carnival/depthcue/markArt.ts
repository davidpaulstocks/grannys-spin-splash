/** The landing mark's baked pictures (nothing is drawn in code per frame): three puddles with a splash crown (calm blue, warm orange, ready gold), one inner target ring, one soft glow. */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CUE } from './depthcue.data';
import { HEAT } from '../meterheat/meterheat.data';
import { bakeReticle } from './reticleArt';
import type { CueState } from './cueRules';

const W = CUE.bakePx;
const H = W * CUE.flat;
const CROWN = 8;
/** The crown's droplets sit a little outside the rim; the texture reaches past them. */
const REACH = 1.22;
const WASH: Record<CueState, number> = {
  calm: COLOUR.waterBlue,
  hot: COLOUR.heatOrange,
  ready: COLOUR.sunnyGold,
};

/** Half the texture's width and height, logical px at the baked size. */
export const MARK_HALF = { w: W * REACH, h: H * REACH + 8 } as const;

function bakePuddle(scene: Phaser.Scene, key: string, colour: number): void {
  bakeGraphicsRect(scene, key, MARK_HALF.w, MARK_HALF.h, (g) => {
    g.fillStyle(COLOUR.ink, 0.28).fillEllipse(0, 6, W * 2.04, H * 2.04);
    g.fillStyle(colour, 0.78).fillEllipse(0, 0, W * 2, H * 2);
    g.fillStyle(COLOUR.cloud, 0.22).fillEllipse(0, -H * 0.18, W * 1.5, H * 1.05);
    g.lineStyle(CUE.rimPx + CUE.inkPx * 2, COLOUR.ink, 0.6).strokeEllipse(0, 0, W * 2, H * 2);
    g.lineStyle(CUE.rimPx, COLOUR.cloud, 1).strokeEllipse(0, 0, W * 2, H * 2);
    g.lineStyle(3, colour, 1).strokeEllipse(0, 0, W * 1.8, H * 1.8);
    for (let i = 0; i < CROWN; i++) {
      const a = ((i + 0.5) / CROWN) * Math.PI * 2;
      const x = Math.cos(a) * W * 1.13;
      const y = Math.sin(a) * H * 1.13;
      g.fillStyle(COLOUR.ink, 0.7).fillCircle(x, y, 8.5);
      g.fillStyle(COLOUR.cloud, 1).fillCircle(x, y, 5.8);
    }
  });
}

/** Bakes every picture of the mark (asks are free once they exist). */
export function bakeMark(scene: Phaser.Scene): void {
  (Object.keys(WASH) as CueState[]).forEach((s) => bakePuddle(scene, CUE.keys[s], WASH[s]));
  // The crisp reticle, pale so the meter's heat tints it per frame.
  bakeReticle(scene, HEAT.keys.puddle, HEAT.keys.lock);
  bakeGraphicsRect(scene, CUE.keys.inner, W, H + 4, (g) => {
    g.lineStyle(9 + CUE.inkPx * 2, COLOUR.ink, 0.7).strokeEllipse(0, 0, W * 2, H * 2);
    g.lineStyle(9, 0xffffff, 1).strokeEllipse(0, 0, W * 2, H * 2);
    g.fillStyle(COLOUR.ink, 0.85).fillEllipse(0, 0, 30, 30 * CUE.flat * 1.6);
    g.fillStyle(0xffffff, 1).fillEllipse(0, 0, 18, 18 * CUE.flat * 1.6);
  });
  bakeGraphicsRect(scene, CUE.keys.glow, W * 1.5, H * 1.5, (g) => {
    for (let i = 7; i >= 1; i--) {
      g.fillStyle(0xffffff, 0.07).fillEllipse(0, 0, W * 3 * (i / 7), H * 3 * (i / 7));
    }
  });
}
