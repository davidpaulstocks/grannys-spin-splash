/**
 * The pull gauge, in place of the old full circle round the press: a row of small ticks along the
 * drag from where the finger went down out to the full pull, lighting up in the aim's colour ramp
 * (Cloud, the launcher's colour, gold) as the finger passes them, and a short dashed arc at the
 * full pull that turns gold when the pull is ready. It fades in only while pulling. Pooled pictures.
 */

import type Phaser from 'phaser';

import { AIM_LOOK } from './aimLook.data';
import { AIM_CAP, bakeAimBasics } from './aimArt';
import { gaugeAlpha, gaugeTicks, rampColour } from './aimLookRules';

/** What one frame of the gauge shows. */
export interface GaugeFrame {
  /** Where the finger went down, and the way it has dragged (radians). */
  x: number;
  y: number;
  angle: number;
  /** The full pull, px; the share of it pulled; the power; ready (a perfect pull). */
  full: number;
  fraction: number;
  power: number;
  ready: boolean;
  tint: number;
}

export class PullGauge {
  private readonly _ticks: Phaser.GameObjects.Image[];
  private readonly _arc: Phaser.GameObjects.Image[];
  private readonly _scale: number;

  constructor(scene: Phaser.Scene, depth: number) {
    this._scale = bakeAimBasics(scene).cap;
    const mk = (): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, AIM_CAP).setDepth(depth).setScale(this._scale).setVisible(false);
    this._ticks = Array.from({ length: AIM_LOOK.gaugeTicks }, mk);
    this._arc = Array.from({ length: AIM_LOOK.gaugeArcDashes }, mk);
  }

  show(f: GaugeFrame): void {
    const fade = gaugeAlpha(f.fraction);
    const ux = Math.cos(f.angle);
    const uy = Math.sin(f.angle);
    gaugeTicks(f.fraction).forEach((t, i) => {
      const img = this._ticks[i] as Phaser.GameObjects.Image;
      const d = t.at * f.full;
      const grow = t.lit ? 1 : 0.7;
      img
        .setVisible(fade > 0)
        .setPosition(f.x + ux * d, f.y + uy * d)
        // Each tick stands across the drag, like the marks on a ruler.
        .setRotation(f.angle + Math.PI / 2)
        .setScale(this._scale * grow, this._scale)
        .setTint(t.lit ? rampColour(t.at * f.power, f.tint, f.ready) : AIM_LOOK.cloud)
        .setAlpha(fade * (t.lit ? 0.95 : AIM_LOOK.gaugeUnlitAlpha));
    });
    const n = this._arc.length;
    const full = f.fraction >= 0.999;
    this._arc.forEach((img, i) => {
      const a = f.angle + AIM_LOOK.gaugeArcSpan * (i / (n - 1) - 0.5);
      img
        .setVisible(fade > 0)
        .setPosition(f.x + Math.cos(a) * f.full, f.y + Math.sin(a) * f.full)
        // The arc's dashes lie along the circle.
        .setRotation(a + Math.PI / 2)
        .setScale(this._scale)
        .setTint(f.ready ? AIM_LOOK.gold : full ? f.tint : AIM_LOOK.cloud)
        .setAlpha(fade * (full || f.ready ? 0.95 : 0.5));
    });
  }

  hide(): void {
    for (const i of [...this._ticks, ...this._arc]) i.setVisible(false);
  }

  destroy(): void {
    for (const i of [...this._ticks, ...this._arc]) i.destroy();
  }
}
