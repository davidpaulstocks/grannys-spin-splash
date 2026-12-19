/**
 * Variant B, a prototype: a hands-free arcade turret. The blaster's side-on picture (turned in code
 * to the aim, as in the old view) sits big at the bottom centre between two yoke arms on a baked
 * steel pedestal, with an arcade grip on each side. Everything is baked from code; a painted mount
 * would replace it. Granny stays hidden: the player is the one behind the gun.
 */

import type Phaser from 'phaser';

import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import { TURRET_PIVOT_LIFT_SHARE } from './touch.data';

const BACK = 'turret-back';
const FRONT = 'turret-front';
const STEEL = 0x3b4256;
const STEEL_LIGHT = 0x5a647e;
const RUBBER = 0x24262f;

export class TurretMount {
  private readonly _pieces: Phaser.GameObjects.Image[] = [];

  constructor(_kit: ConcertKit) {
    const scene = _kit.scene;
    const h = view.height;
    const w = view.right - view.left;
    const pivot = { x: view.centreX, y: view.bottom - h * TURRET_PIVOT_LIFT_SHARE };
    const halfW = Math.min(w * 0.46, 380);
    const baseH = h * 0.11;
    // Behind the gun: the pedestal and the two yoke arms with their bolts.
    bakeGraphicsRect(scene, BACK, halfW, baseH + h * 0.2, (g) => {
      const y0 = h * 0.2;
      g.fillStyle(STEEL, 1).fillRoundedRect(-halfW, y0, halfW * 2, baseH, 28);
      g.fillStyle(STEEL_LIGHT, 1).fillRoundedRect(-halfW + 8, y0 + 6, halfW * 2 - 16, 14, 7);
      g.lineStyle(5, COLOUR.ink, 1).strokeRoundedRect(-halfW, y0, halfW * 2, baseH, 28);
      for (const sx of [-1, 1]) {
        g.fillStyle(STEEL, 1).fillRoundedRect(sx * 70 - 22, 0, 44, y0 + 20, 12);
        g.lineStyle(5, COLOUR.ink, 1).strokeRoundedRect(sx * 70 - 22, 0, 44, y0 + 20, 12);
        g.fillStyle(COLOUR.heatOrange, 1).fillCircle(sx * 70, 0.0 + 4, 14);
        g.lineStyle(4, COLOUR.ink, 1).strokeCircle(sx * 70, 4, 14);
      }
    });
    const back = addBaked(scene, BACK).setDepth(38);
    back.setPosition(pivot.x, pivot.y + (baseH + h * 0.2) * 0.5 - h * 0.2 + 0).setOrigin(0.5, 0.5);
    // In front of the gun: two arcade grips, left and right, each a rubber handle on a steel post.
    const gripW = Math.min(w * 0.3, 260);
    bakeGraphicsRect(scene, FRONT, gripW + 40, 110, (g) => {
      for (const sx of [-1, 1]) {
        const x = sx * gripW;
        g.fillStyle(STEEL, 1).fillRoundedRect(x - 18, 20, 36, 90, 10);
        g.fillStyle(RUBBER, 1).fillRoundedRect(x - 26, -90, 52, 150, 24);
        g.lineStyle(5, COLOUR.ink, 1).strokeRoundedRect(x - 26, -90, 52, 150, 24);
        g.fillStyle(sx > 0 ? 0xd9482f : COLOUR.waterBlue, 1).fillCircle(x, -96, 26);
        g.lineStyle(5, COLOUR.ink, 1).strokeCircle(x, -96, 26);
        g.fillStyle(0xffffff, 0.35).fillEllipse(x - 8, -106, 18, 10);
      }
    });
    const front = addBaked(scene, FRONT).setDepth(42);
    front.setPosition(pivot.x, view.bottom - 90);
    this._pieces.push(back, front);
    // The gun turns about the pivot: Granny (hidden) is moved so her grip point is the pivot.
    const granny = _kit.granny;
    granny.setVisible(false);
    granny.setPosition(pivot.x, pivot.y);
    const grip = granny.getGunGripOrigin();
    granny.setPosition(pivot.x, pivot.y + (pivot.y - grip.y));
    _kit.gunSprite.setDepth(40);
  }

  destroy(): void {
    for (const p of this._pieces) p.destroy();
  }
}
