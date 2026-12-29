/** The meter heat's two baked pictures: a bubble and a steam puff. */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { HEAT } from './meterheat.data';

export function bakeHeat(scene: Phaser.Scene): void {
  const r = HEAT.bubblePx;
  bakeGraphicsRect(scene, HEAT.keys.bubble, r + 2, r + 2, (g) => {
    g.fillStyle(0xffffff, 0.28).fillCircle(0, 0, r);
    g.lineStyle(2.5, 0xffffff, 0.95).strokeCircle(0, 0, r - 1);
    g.fillStyle(0xffffff, 0.95).fillCircle(-r * 0.35, -r * 0.35, r * 0.28);
  });
  bakeGraphicsRect(scene, HEAT.keys.steam, 22, 22, (g) => {
    for (let i = 6; i >= 1; i--) g.fillStyle(0xffffff, 0.12).fillCircle(0, 0, 4 + i * 3);
  });
}
