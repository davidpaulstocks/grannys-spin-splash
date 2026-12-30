/** The plate and three padlock pips behind the corner cage, so it reads as an interface badge counting padlocks, not a target. Baked, a few quads. */

import Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { bakePlateAs } from '../../../ui/glass/glassPaint';
import { glassOn } from '../../../ui/glass/glassOn';
import { COLOUR } from '../../../utils/colour';
import type { ArcStage } from '../ArcStage';
import { CAGE_BADGE as B } from './cageBadge.data';

const PIPS = 3;
const PIP_SHUT = 'cage_badge_pip_shut';
const PIP_OPEN = 'cage_badge_pip_open';
const PLATE_W = 160;
const PLATE_H = 220;
const PLATE = 'cage_badge_plate';

export class CageBadge {
  private readonly _plate: Phaser.GameObjects.Image;
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private _alpha = 0;
  private _broken = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    if (glassOn()) bakePlateAs(_scene, PLATE, 'dark', PLATE_W, PLATE_H, B.radius * 2);
    bakeGraphicsRect(_scene, PLATE, PLATE_W / 2 + B.outline, PLATE_H / 2 + B.outline, (g) => {
      g.fillStyle(COLOUR.cloud, 1);
      g.fillRoundedRect(-PLATE_W / 2, -PLATE_H / 2, PLATE_W, PLATE_H, B.radius * 3);
      g.lineStyle(B.outline * 2, COLOUR.ink, 1);
      g.strokeRoundedRect(-PLATE_W / 2, -PLATE_H / 2, PLATE_W, PLATE_H, B.radius * 3);
    });
    const half = B.pip / 2 + 2;
    for (const [key, fill] of [
      [PIP_SHUT, 0x6b6f8c],
      [PIP_OPEN, COLOUR.sunnyGold],
    ] as const)
      bakeGraphicsRect(_scene, key, half, half, (g) => {
        g.fillStyle(fill, 1);
        g.fillCircle(0, 0, B.pip / 2);
        g.lineStyle(3, COLOUR.ink, 1);
        g.strokeCircle(0, 0, B.pip / 2);
      });
    this._plate = _scene.add
      .image(0, 0, PLATE)
      .setScale(BAKED_SCALE)
      .setDepth(B.depth)
      .setVisible(false);
    for (let i = 0; i < PIPS; i++)
      this._pips.push(
        _scene.add
          .image(0, 0, PIP_SHUT)
          .setScale(BAKED_SCALE)
          .setDepth(B.depth + 0.1)
          .setVisible(false),
      );
  }

  /** One frame: `show` when the corner cage is on stage and not on its way to the middle. */
  update(dtS: number, arc: ArcStage, show: boolean): void {
    const box = show && arc.isCaged ? arc.cageBox() : null;
    this._alpha = Math.max(
      0,
      Math.min(1, this._alpha + ((box ? 1 : 0) - this._alpha) * Math.min(1, dtS / B.fadeS)),
    );
    const on = this._alpha > 0.02 && !!box;
    this._plate.setVisible(on);
    for (const p of this._pips) p.setVisible(on);
    if (!on || !box) return;
    const w = box.w + B.padX * 2;
    const top = box.footY - box.h - B.padTop;
    const h = box.h + B.padTop + B.rowH;
    this._plate
      .setPosition(box.x, top + h / 2)
      .setDisplaySize(w + B.outline * 2, h + B.outline * 2)
      .setAlpha(B.plateAlpha * this._alpha);
    const step = B.pip + B.pipGap;
    const y = box.footY + B.rowH / 2 - 2;
    const popped = arc.broken > this._broken;
    this._broken = arc.broken;
    this._pips.forEach((p, i) => {
      const open = i < arc.broken;
      p.setTexture(open ? PIP_OPEN : PIP_SHUT)
        .setPosition(box.x + (i - 1) * step, y)
        .setAlpha(this._alpha);
      if (popped && i === arc.broken - 1)
        this._scene.tweens.add({
          targets: p,
          scale: { from: BAKED_SCALE * 1.8, to: BAKED_SCALE },
          duration: 260,
          ease: 'Back.Out',
        });
    });
  }

  destroy(): void {
    this._plate.destroy();
    for (const p of this._pips) p.destroy();
  }
}
