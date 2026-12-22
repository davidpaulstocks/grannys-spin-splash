/** The dotted shot-line preview: a pool of baked dots marching along a polyline and a ring where it ends. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CTL } from './controls.data';
import { LOCK_ART } from './lock/lockArt';
import { LockOn } from './lock/LockOn';
import type { LockTarget } from './lock/lockRules';
import { dotsAlong } from './previewRules';
import type { Pt } from './slingRules';

const DOT = 'ctl-dot';
export const RING_KEY = 'ctl-end';
const RING = RING_KEY;
const MARCH_PX_S = 60;
/** Radius of the baked end ring, px: a splash or puddle ring grows from it. */
const END_RING_PX = 19;

export function bakeControlArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, DOT, 8, (g) => {
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 5.5);
    g.lineStyle(2.5, COLOUR.ink, 1).strokeCircle(0, 0, 5.5);
  });
  // The plain landing ring: small and thin, so the lock-on's brackets are the loud thing.
  bakeGraphics(scene, RING, 26, (g) => {
    g.lineStyle(4.5, COLOUR.ink, 1).strokeCircle(0, 0, END_RING_PX);
    g.lineStyle(2.2, 0xffffff, 1).strokeCircle(0, 0, END_RING_PX);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 3.5);
  });
}

export class PreviewLine {
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _end: Phaser.GameObjects.Image;
  private readonly _bomb: Phaser.GameObjects.Image;
  private readonly _lock: LockOn;

  constructor(scene: Phaser.Scene) {
    bakeControlArt(scene);
    for (let i = 0; i < CTL.dotMax; i++)
      this._dots.push(
        scene.add.image(0, 0, DOT).setScale(BAKED_SCALE).setDepth(CTL.dotDepth).setVisible(false),
      );
    this._end = scene.add
      .image(0, 0, RING)
      .setScale(BAKED_SCALE)
      .setDepth(CTL.dotDepth)
      .setVisible(false);
    this._lock = new LockOn(scene);
    this._bomb = scene.add
      .image(0, 0, LOCK_ART.bomb)
      .setScale(BAKED_SCALE)
      .setDepth(CTL.dotDepth + 1)
      .setVisible(false);
  }

  /** Draws the line along `points`; `hot` tints it gold (it reaches something), `strength` 0..1 fades it. */
  show(
    points: readonly Pt[],
    end: Pt,
    hot: boolean,
    timeMs: number,
    strength = 1,
    endRadius = 0,
    locks: readonly LockTarget[] = [],
  ): void {
    const pts = dotsAlong(points, CTL.dotGapPx, (timeMs / 1000) * MARCH_PX_S, CTL.dotMax);
    const tint = hot ? COLOUR.sunnyGold : 0xffffff;
    this._dots.forEach((d, i) => {
      const p = pts[i];
      if (!p) return void d.setVisible(false);
      d.setVisible(true)
        .setPosition(p.x, p.y)
        .setTint(tint)
        .setAlpha((0.35 + 0.65 * (1 - i / CTL.dotMax)) * strength);
    });
    // On a lock the arc ends on the creature's centre with the little bomb, and no ring: the brackets are the mark.
    const main = locks[0];
    const onBody = !!main && Math.hypot(end.x - main.x, end.y - main.y) < 8;
    this._lock.set(locks);
    this._bomb.setVisible(onBody).setPosition(end.x, end.y);
    this._end
      .setVisible(!onBody)
      .setPosition(end.x, end.y)
      .setScale(BAKED_SCALE * Math.max(1, endRadius / END_RING_PX))
      .setTint(tint)
      .setAlpha(onBody ? 0.45 : 0.5 + 0.5 * strength);
  }

  /** The shot is fired: any lock flashes and fades where it stands. */
  fired(): void {
    this._lock.fired();
  }

  hide(): void {
    for (const d of this._dots) d.setVisible(false);
    this._end.setVisible(false);
    this._bomb.setVisible(false);
    this._lock.set([]);
  }

  destroy(): void {
    this._lock.destroy();
    this._bomb.destroy();
    for (const d of this._dots) d.destroy();
    this._end.destroy();
  }
}
