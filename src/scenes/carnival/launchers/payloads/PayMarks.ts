/**
 * What the aim's preview adds for the `pay` arm's payloads, beside the rings `FanRings` shows: a
 * cluster's faint outer ring (how far its bomblets reach), a roller's lane (two dotted lines, where it
 * rolls and how wide it bowls), a mega's big ring breathing and its aftershock's faint ring; the
 * phase-2 payloads' marks are `PayMarks2`'s. Baked aim pictures in small pools
 * (`controls/aim/aimArt.ts`); nothing is traced per frame.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { COLOUR } from '../../../../utils/colour';
import { CTL } from '../../controls/controls.data';
import { beadPic, dashedPic } from '../../controls/aim/aimArt';
import { beadsAlong } from '../../controls/previewRules';
import type { PayloadMarks } from './payPlan';
import { PayMarks2 } from './PayMarks2';
import { PayMarks3 } from './PayMarks3';
import { isPhase3Mark } from './payPlan4';

/** Every number of the marks. */
const MARKS = {
  /** Dashes of the outer rings, and of the mega's breathing ring. */
  faintDashes: 22,
  bigDashes: 36,
  faintAlpha: 0.5,
  bigAlpha: 0.62,
  /** The mega's ring swells and settles this much, this many times a second. */
  pulse: 0.06,
  pulseHz: 1.6,
  /** The lane's dots: their radius and gap, px, and how many a side at most (fewer on a slow phone). */
  laneDotPx: 3.6,
  laneGapPx: LOW_POWER ? 30 : 22,
  laneDots: LOW_POWER ? 26 : 36,
  laneAlpha: 0.9,
} as const;

export class PayMarks {
  private readonly _outer: Phaser.GameObjects.Image;
  private readonly _big: Phaser.GameObjects.Image;
  private readonly _lane: Phaser.GameObjects.Image[] = [];
  /** The phase-2 payloads' marks, and phase 3's. */
  private readonly _more: PayMarks2;
  private readonly _p3: PayMarks3;

  constructor(private readonly _scene: Phaser.Scene) {
    this._more = new PayMarks2(_scene);
    this._p3 = new PayMarks3(_scene);
    const add = (): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, '__DEFAULT').setDepth(CTL.dotDepth).setVisible(false);
    this._outer = add();
    this._big = add();
    const dot = beadPic(_scene, MARKS.laneDotPx);
    for (let i = 0; i < MARKS.laneDots * 2; i++)
      this._lane.push(add().setTexture(dot.key).setScale(dot.scale));
  }

  /** Shows the marks of one plan (`null`: none), gold when `hot`, faded by `alpha`. */
  show(m: PayloadMarks | null | undefined, hot: boolean, alpha: number): void {
    this.hide();
    if (!m) return;
    const tint = hot ? COLOUR.sunnyGold : 0xffffff;
    const faint = MARKS.faintAlpha * alpha;
    if (m.kind === 'roller') return this._laneDots(m.from, m.to, m.half, tint, alpha);
    if (isPhase3Mark(m)) return this._p3.show(m, hot, alpha);
    if (m.kind !== 'cluster' && m.kind !== 'mega') return this._more.show(m, hot, alpha);
    if (m.kind === 'cluster') {
      // Its own splash as a plain ring (a lock hides the reticle's), its bomblets' reach faint around it.
      this._ring(this._big, m.x, m.y, m.inner, MARKS.bigDashes, MARKS.bigAlpha * alpha, tint);
      return this._ring(this._outer, m.x, m.y, m.outer, MARKS.faintDashes, faint, tint);
    }
    // The mega's ring breathes: it swells and brightens, then settles (still on a slow phone: no swell).
    const wave = Math.sin((this._scene.time.now / 1000) * Math.PI * 2 * MARKS.pulseHz);
    const swell = LOW_POWER ? 1 : 1 + MARKS.pulse * wave;
    const glow = MARKS.bigAlpha + (1 - MARKS.bigAlpha) * (0.5 + 0.5 * wave);
    this._ring(this._big, m.x, m.y, m.r * swell, MARKS.bigDashes, glow * alpha, tint, m.r);
    this._ring(this._outer, m.x, m.y, m.after, MARKS.faintDashes, faint, tint);
  }

  /** A dashed ring of radius `r` (0 hides it); `bakedR` keeps one picture while it breathes. */
  private _ring(
    img: Phaser.GameObjects.Image,
    x: number,
    y: number,
    r: number,
    dashes: number,
    alpha: number,
    tint: number,
    bakedR = r,
  ): void {
    if (r <= 0 || alpha <= 0) return void img.setVisible(false);
    const pic = dashedPic(this._scene, bakedR, dashes);
    img
      .setTexture(pic.key)
      .setScale((pic.scale * r) / bakedR)
      .setPosition(x, y)
      .setTint(tint)
      .setAlpha(alpha)
      .setVisible(true);
  }

  private _laneDots(
    from: { x: number; y: number },
    to: { x: number; y: number },
    half: number,
    tint: number,
    alpha: number,
  ): void {
    const a = Math.atan2(to.y - from.y, to.x - from.x);
    const nx = -Math.sin(a) * half;
    const ny = Math.cos(a) * half;
    [1, -1].forEach((side, k) => {
      const line = [
        { x: from.x + nx * side, y: from.y + ny * side },
        { x: to.x + nx * side, y: to.y + ny * side },
      ];
      const { beads } = beadsAlong(line, MARKS.laneGapPx, 0, MARKS.laneDots);
      for (let i = 0; i < MARKS.laneDots; i++) {
        const d = this._lane[k * MARKS.laneDots + i];
        const p = beads[i];
        if (d && p)
          d.setVisible(true)
            .setPosition(p.x, p.y)
            .setTint(tint)
            .setAlpha(MARKS.laneAlpha * alpha);
      }
    });
  }

  hide(): void {
    this._more.hide();
    this._p3.hide();
    this._outer.setVisible(false);
    this._big.setVisible(false);
    for (const d of this._lane) d.setVisible(false);
  }

  destroy(): void {
    this._more.destroy();
    this._p3.destroy();
    this._outer.destroy();
    this._big.destroy();
    for (const d of this._lane) d.destroy();
  }
}
