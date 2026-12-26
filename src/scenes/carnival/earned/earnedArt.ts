/** The earned boss's baked pictures: a gold pip (full and spent) and the pulsing ring round a last creature. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const PIP_ON = 'earn_pip_on';
export const PIP_OFF = 'earn_pip_off';
export const LAST_RING = 'earn_ring';
export const PIP_R = 20;
export const LAST_RING_R = 60;

export function bakeEarned(scene: Phaser.Scene): void {
  bakeGraphics(scene, PIP_ON, PIP_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 0.9).fillCircle(0, 0, PIP_R + 3);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, PIP_R - 1);
    g.fillStyle(COLOUR.cloud, 0.7).fillCircle(-PIP_R * 0.32, -PIP_R * 0.32, PIP_R * 0.28);
  });
  bakeGraphics(scene, PIP_OFF, PIP_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 0.45).fillCircle(0, 0, PIP_R + 3);
    g.lineStyle(3, COLOUR.cloud, 0.5).strokeCircle(0, 0, PIP_R - 3);
  });
  bakeGraphics(scene, LAST_RING, LAST_RING_R + 12, (g) => {
    g.lineStyle(16, COLOUR.sunnyGold, 0.3).strokeCircle(0, 0, LAST_RING_R);
    g.lineStyle(9, COLOUR.ink, 0.85).strokeCircle(0, 0, LAST_RING_R);
    g.lineStyle(5, COLOUR.sunnyGold, 1).strokeCircle(0, 0, LAST_RING_R);
  });
}
