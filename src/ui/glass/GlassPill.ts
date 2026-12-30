/** A small status pill: glass, a coloured dot that says how things stand, and one big number with its unit. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { BigNumber } from './BigNumber';
import { GlassPlate } from './GlassPlate';
import { bakeCanvas } from './glassPaint';
import { onGrid } from './glassRules';

const DOT_R = 6;
const DOT_HALF = 14;
const PAD_X = 16;
const DOT_GAP = 10;

/** A dot with a soft halo of its own colour (white, tinted by its user). */
export function bakeDot(scene: Phaser.Scene): string {
  return bakeCanvas(scene, 'glass:dot', DOT_HALF * 2, DOT_HALF * 2, (c) => {
    const g = c.createRadialGradient(0, 0, DOT_R * 0.6, 0, 0, DOT_HALF);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(-DOT_HALF, -DOT_HALF, DOT_HALF * 2, DOT_HALF * 2);
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(0, 0, DOT_R, 0, Math.PI * 2);
    c.fill();
  });
}

export class GlassPill {
  readonly root: Phaser.GameObjects.Container;
  private readonly _plate: GlassPlate;
  private readonly _dot: Phaser.GameObjects.Image | null;
  private readonly _num: BigNumber;
  private _w = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly _o: { px: number; h: number; dot: boolean; roll?: boolean },
  ) {
    this._plate = new GlassPlate(scene, 0, 'dark', _o.h / 2);
    this._dot = _o.dot ? scene.add.image(0, 0, bakeDot(scene)).setScale(BAKED_SCALE) : null;
    this._num = new BigNumber(scene, { px: _o.px, align: 'left', roll: _o.roll });
    this._plate.setVisible(true);
    this.root = scene.add.container(0, 0, [
      this._plate.image,
      ...(this._dot ? [this._dot] : []),
      this._num.root,
    ]);
  }

  /** Shows the number; the pill is as wide as it needs, on the grid (it never narrows while it counts). */
  set(main: string, unit = '', pre = '', colour = 0xffffff): this {
    this._num.set(main, unit, pre).setTint(colour);
    this._dot?.setTint(colour);
    const lead = this._dot ? DOT_R * 2 + DOT_GAP : 0;
    const w = Math.max(this._w, onGrid(this._num.width + lead + PAD_X * 2));
    if (w !== this._w) {
      this._w = w;
      this._plate.cover({ x: -w / 2, y: -this._o.h / 2, w, h: this._o.h });
    }
    const left = -(this._num.width + lead) / 2;
    this._dot?.setX(left + DOT_R);
    this._num.root.setX(left + lead);
    return this;
  }

  /** The pill may narrow again (it is off screen). */
  relax(): void {
    this._w = 0;
  }

  get width(): number {
    return this._w;
  }

  update(dtMs: number): void {
    this._num.update(dtMs);
  }

  destroy(): void {
    this._num.destroy();
    this._plate.destroy();
    this._dot?.destroy();
    this.root.destroy();
  }
}
