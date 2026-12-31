/** The streak: three small stars, one lit for each world in a row won with no villain win. Three lit make the next world gold. On the hub where it shows, else in the top corner. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../../utils/bake';
import { WHEEL_LOOK } from '../wheel.data';

const STARS = 3;
const R = 20;
const GAP = 46;

function bakeStar(scene: Phaser.Scene, lit: boolean): string {
  const k = `spin-star-${lit ? 'lit' : 'dim'}`;
  bakeGraphics(scene, k, R + 4, (g) => {
    const pts = (r0: number): { x: number; y: number }[] =>
      Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? r0 : r0 * 0.5;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r };
      });
    g.fillStyle(WHEEL_LOOK.inkColour, 1);
    g.fillPoints(pts(R + 3), true);
    g.fillStyle(lit ? WHEEL_LOOK.goldColour : 0x8a7a55, 1);
    g.fillPoints(pts(R - 3), true);
  });
  return k;
}

/** A dark pill behind them, so they read on the gold hub. */
function bakePlate(scene: Phaser.Scene): string {
  const k = 'spin-star-plate';
  const w = GAP * 2 + R * 2 + 34;
  const h = R * 2 + 26;
  bakeGraphicsRect(scene, k, w / 2 + 2, h / 2 + 2, (g) => {
    g.fillStyle(WHEEL_LOOK.inkColour, 0.72);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  });
  return k;
}

export class StreakStars {
  readonly root: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, x: number, y: number, streak: number) {
    this.root = scene.add.container(x, y);
    this.root.add(scene.add.image(0, -1, bakePlate(scene)).setScale(BAKED_SCALE));
    for (let i = 0; i < STARS; i++) {
      const mid = i === 1;
      this.root.add(
        scene.add
          .image((i - 1) * GAP, mid ? -8 : 4, bakeStar(scene, i < streak))
          .setScale(BAKED_SCALE * (mid ? 1.15 : 1)),
      );
    }
  }
}
