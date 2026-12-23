/** What the sprayed cage looks like: a gold glow on the lit lock, the one draining target ring round it, cracks across the bars, the dark that isolates the cage. */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { strokeArc } from '../../utils/cheapShapes';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { ART } from './carnivalArt';
import { CAGE } from './carnival.data';

const D = { glow: 29, ring: 31, dim: 39, cracks: 46 } as const;
const GOLD_GLOW = 0xffd34d;
const DIM_SIZE_K = 3;

export class CageFx {
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Graphics;
  private readonly _cracks: Phaser.GameObjects.Graphics;
  private readonly _dim: Phaser.GameObjects.Image;
  private _crackStage = -1;

  constructor(scene: Phaser.Scene) {
    this._glow = scene.add
      .image(0, 0, ART.glow)
      .setDepth(D.glow)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(GOLD_GLOW)
      .setVisible(false);
    this._ring = scene.add.graphics().setDepth(D.ring).setVisible(false);
    this._cracks = scene.add.graphics().setDepth(D.cracks).setVisible(false);
    this._dim = scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDepth(D.dim)
      .setDisplaySize(view.width * DIM_SIZE_K, view.height * DIM_SIZE_K)
      .setAlpha(0);
  }

  /** Dark over everything but the cage (0 to 1 of the dim's full strength). */
  setDim(k: number): void {
    this._dim.setAlpha(CAGE.dimAlpha * Math.min(1, Math.max(0, k)));
  }

  /**
   * The glow and the ONE target ring round a lit target at (x, y) with hit radius r. The ring is what
   * is left to break (or the time left before it frees itself): `remaining` starts at 1 and DRAINS to 0.
   */
  show(x: number, y: number, r: number, remaining: number, age: number): void {
    const fill = 1 - Math.min(1, Math.max(0, remaining));
    const pulse = 0.5 + 0.5 * Math.sin(age * CAGE.pulseHz * Math.PI * 2);
    this._glow
      .setVisible(true)
      .setPosition(x, y)
      .setScale(BAKED_SCALE * (r / 70) * (1 + 0.18 * pulse))
      .setAlpha(0.55 + 0.35 * pulse + fill * 0.2);
    const g = this._ring.setVisible(true).clear();
    const rr = r * 0.62;
    g.lineStyle(CAGE.ringWidth + 4, COLOUR.ink, 0.55).strokeCircle(x, y, rr);
    if (remaining > 0.01) {
      // Redrawn every frame it shows: the opaque drain arc is traced with a third of Phaser's points
      // (the see-through ink circle under it keeps Phaser's own, whose joins show through it).
      g.lineStyle(CAGE.ringWidth, COLOUR.cloud, 1);
      strokeArc(g, x, y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remaining);
    }
  }

  /** Lifts the glow, ring and cracks above the dark of the final spray. */
  raise(): void {
    this._glow.setDepth(D.glow + 15);
    this._ring.setDepth(D.ring + 17);
  }

  /** Puts the glow and ring back under the minions. */
  lower(): void {
    this._glow.setDepth(D.glow);
    this._ring.setDepth(D.ring);
  }

  /** Hides the glow and ring. */
  hide(): void {
    this._glow.setVisible(false);
    this._ring.setVisible(false).clear();
  }

  /** Draws `stage` rounds of cracks across the cage box (a fixed zigzag per crack, so they only ever grow). */
  setCracks(cx: number, cy: number, w: number, h: number, stage: number): void {
    if (stage === this._crackStage) return;
    this._crackStage = stage;
    const g = this._cracks.clear().setVisible(stage > 0);
    for (let i = 0; i < stage * 3; i++) {
      const u = ((i * 0.618) % 1) - 0.5;
      let x = cx + u * w * 0.9;
      let y = cy - h * 0.32 + ((i * 0.37) % 0.5) * h * 0.4;
      g.lineStyle(5, COLOUR.ink, 0.9);
      g.beginPath().moveTo(x, y);
      const lines: number[] = [];
      for (let k = 0; k < 4; k++) {
        x += (((i + k * 3) % 5) - 2) * 6;
        y += h * 0.045;
        lines.push(x, y);
        g.lineTo(x, y);
      }
      g.strokePath();
      g.lineStyle(2, 0xffffff, 0.95)
        .beginPath()
        .moveTo(lines[0] ?? x, lines[1] ?? y);
      for (let k = 2; k < lines.length; k += 2) g.lineTo(lines[k] ?? x, lines[k + 1] ?? y);
      g.strokePath();
    }
  }

  /** Clears the cracks, glow and dark. */
  reset(): void {
    this._crackStage = -1;
    this._cracks.clear().setVisible(false);
    this.hide();
    this.setDim(0);
    this._glow.setDepth(D.glow);
    this._ring.setDepth(D.ring);
  }

  destroy(): void {
    for (const o of [this._glow, this._ring, this._cracks, this._dim]) o.destroy();
  }
}
