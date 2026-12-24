/**
 * The preview's marks for the phase-2 payloads (`pay` arm), shown by `PayMarks`: brackets on a seeker's
 * fourth and fifth creatures (the lock-on brackets the first three), a geyser's faint columns up to the
 * top of the field, a sticky blob's dashed rim as wide as it catches, a boomerang's D-shaped loop as
 * dots marching the way it will fly (still on a slow phone), and (round 3) a walking rapid's short
 * dotted line beyond the ring. Baked pictures in small pools; nothing is traced per frame.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { CTL } from '../../controls/controls.data';
import { beadPic, dashedPic } from '../../controls/aim/aimArt';
import { CORNER_ARM, cornerPic } from '../../controls/lock/lockArt';
import { LOCK, type LockTarget } from '../../controls/lock/lockRules';
import { beadsAlong, pathLength } from '../../controls/previewRules';
import { COLUMN_HALF_H, COLUMN_HALF_W, GEYSER_COLUMN, bakeGeyserColumn } from './geyserArt';
import { GEYSER, SEEKER } from './payload2.data';
import type { Phase2Marks } from './payPlan2';

/** Every number of the marks. */
const MARKS = {
  /** A faint column's alpha. */
  columnAlpha: 0.32,
  /** The sticky rim's dashes and alpha. */
  rimDashes: 24,
  rimAlpha: 0.75,
  /** The loop's dots: radius, least gap and most dots (fewer on a slow phone), their alpha, their march, px/s. */
  dotPx: 4.2,
  dotGapPx: LOW_POWER ? 30 : 21,
  dots: LOW_POWER ? 30 : 48,
  dotAlpha: 1,
  marchPxS: LOW_POWER ? 0 : 70,
  /** No dots this close to the launcher at either end of the loop, px (they would sit on Granny's hands). */
  clearPx: 46,
  /** A walking rapid's line: dots this far apart, none inside the ring at its start, px. */
  walkGapPx: 15,
  walkClearPx: 14,
  /** A bracket's arm against its box: as the lock-on sizes them. */
  armPerHalf: 1 / 46,
  armMin: 0.8,
  armMax: 2.4,
} as const;

const CORNERS: readonly (readonly [number, number])[] = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

export class PayMarks2 {
  private readonly _corners: Phaser.GameObjects.Image[] = [];
  private readonly _cols: Phaser.GameObjects.Image[] = [];
  private readonly _rim: Phaser.GameObjects.Image;
  private readonly _dots: Phaser.GameObjects.Image[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    const add = (key = '__DEFAULT'): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(CTL.dotDepth).setVisible(false);
    const boxes = Math.max(0, SEEKER.maxCount - LOCK.maxSlots);
    for (let i = 0; i < boxes * CORNERS.length; i++)
      this._corners.push(add().setRotation(((i % CORNERS.length) * Math.PI) / 2));
    bakeGeyserColumn(_scene);
    for (let i = 0; i < GEYSER.maxColumns; i++)
      this._cols.push(
        add(GEYSER_COLUMN)
          .setOrigin(0.5, 1)
          .setDepth(CTL.dotDepth - 1),
      );
    this._rim = add();
    const dot = beadPic(_scene, MARKS.dotPx);
    for (let i = 0; i < MARKS.dots; i++) this._dots.push(add(dot.key).setScale(dot.scale));
  }

  /** Shows one phase-2 plan's marks, gold when `hot`, faded by `alpha`. */
  show(m: Phase2Marks, hot: boolean, alpha: number): void {
    this.hide();
    const tint = hot ? COLOUR.sunnyGold : 0xffffff;
    if (m.kind === 'seeker') return this._brackets(m.extra, alpha);
    if (m.kind === 'geyser') return this._columns(m.xs, m.foot, m.top, tint, alpha);
    if (m.kind === 'sticky') {
      const pic = dashedPic(this._scene, m.r, MARKS.rimDashes);
      this._rim
        .setTexture(pic.key)
        .setScale(pic.scale)
        .setPosition(m.x, m.y)
        .setTint(tint)
        .setAlpha(MARKS.rimAlpha * alpha)
        .setVisible(true);
      return;
    }
    if (m.kind === 'walk') return this._walk(m.points, tint, alpha);
    this._loop(m.points, tint, alpha);
  }

  /** A walking rapid's line, from just outside the ring at the aimed spot to its last bomb. */
  private _walk(points: readonly { x: number; y: number }[], tint: number, alpha: number): void {
    const from = points[0];
    const to = points[points.length - 1];
    if (!from || !to) return;
    const march = (this._scene.time.now / 1000) * MARKS.marchPxS;
    const { beads } = beadsAlong([from, to], MARKS.walkGapPx, -march, MARKS.dots);
    let i = 0;
    for (const p of beads) {
      if (p.d < MARKS.walkClearPx) continue;
      this._dots[i++]
        ?.setPosition(p.x, p.y)
        .setTint(tint)
        .setAlpha(MARKS.dotAlpha * alpha)
        .setVisible(true);
    }
  }

  private _brackets(extra: readonly LockTarget[], alpha: number): void {
    extra.forEach((t, k) => {
      const arm = cornerPic(
        this._scene,
        Math.max(MARKS.armMin, Math.min(MARKS.armMax, t.half * MARKS.armPerHalf)) * CORNER_ARM,
      );
      CORNERS.forEach(([sx, sy], i) => {
        this._corners[k * CORNERS.length + i]
          ?.setTexture(arm.key)
          .setOrigin(arm.origin, arm.origin)
          .setScale(arm.scale)
          .setPosition(t.seenX + sx * t.half, t.seenY + sy * t.half)
          .setTint(COLOUR.sunnyGold)
          .setAlpha(alpha)
          .setVisible(true);
      });
    });
  }

  private _columns(
    xs: readonly number[],
    foot: number,
    top: number,
    tint: number,
    alpha: number,
  ): void {
    const h = Math.max(1, foot - top);
    xs.forEach((x, i) =>
      this._cols[i]
        ?.setPosition(x, foot)
        .setScale(
          (BAKED_SCALE * GEYSER.widthPx) / (COLUMN_HALF_W * 2),
          (BAKED_SCALE * h) / (COLUMN_HALF_H * 2),
        )
        .setTint(tint)
        .setAlpha(MARKS.columnAlpha * alpha)
        .setVisible(true),
    );
  }

  private _loop(points: readonly { x: number; y: number }[], tint: number, alpha: number): void {
    const march = (this._scene.time.now / 1000) * MARKS.marchPxS;
    const gap = Math.max(MARKS.dotGapPx, pathLength(points) / MARKS.dots);
    const { beads, total } = beadsAlong(points, gap, -march, MARKS.dots);
    let i = 0;
    for (const p of beads) {
      if (p.d < MARKS.clearPx || p.d > total - MARKS.clearPx) continue;
      this._dots[i++]
        ?.setPosition(p.x, p.y)
        .setTint(tint)
        .setAlpha(MARKS.dotAlpha * alpha)
        .setVisible(true);
    }
  }

  hide(): void {
    for (const c of this._corners) c.setVisible(false);
    for (const c of this._cols) c.setVisible(false);
    this._rim.setVisible(false);
    for (const d of this._dots) d.setVisible(false);
  }

  destroy(): void {
    for (const c of this._corners) c.destroy();
    for (const c of this._cols) c.destroy();
    this._rim.destroy();
    for (const d of this._dots) d.destroy();
  }
}
