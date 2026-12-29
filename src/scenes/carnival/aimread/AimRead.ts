/**
 * The aim read: the primary cue of a pull. A ring (with the bomb ghost inside it) hangs in the air at
 * the true aim point, a thin dotted drop-line falls from it to its small shadow on the lawn, so both
 * how far and how high are legible. As the pull deepens the ring climbs the line to a flying
 * creature. Baked pictures in pools; nothing is traced per frame.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { blockedAt } from '../peek/coverFeedback';
import type { Landing } from '../depthfire/DepthFire';
import { lawnY, type Lawn } from '../depthfire/depthFireRules';
import { cueState, fadeStep, markHalf } from '../depthcue/cueRules';
import { heatHook } from '../meterheat/heatHook';
import { AIMREAD } from './aimread.data';
import { dropDots, ringHalf, shadowShare } from './aimReadRules';

const TINT = { calm: 0xffffff, hot: COLOUR.heatOrange, ready: COLOUR.sunnyGold } as const;

export function bakeAimRead(scene: Phaser.Scene): void {
  const r = AIMREAD.bakePx;
  bakeGraphics(scene, AIMREAD.keys.ring, r + 14, (g) => {
    g.lineStyle(AIMREAD.ringPx + AIMREAD.inkPx * 2, COLOUR.ink, 0.75).strokeCircle(0, 0, r);
    g.lineStyle(AIMREAD.ringPx, 0xffffff, 1).strokeCircle(0, 0, r);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const x0 = Math.cos(a) * (r - 4);
      const y0 = Math.sin(a) * (r - 4);
      const x1 = Math.cos(a) * (r + 12);
      const y1 = Math.sin(a) * (r + 12);
      g.lineStyle(7, COLOUR.ink, 0.75).lineBetween(x0, y0, x1, y1);
      g.lineStyle(3.5, 0xffffff, 1).lineBetween(x0, y0, x1, y1);
    }
  });
  bakeGraphics(scene, AIMREAD.keys.dot, AIMREAD.dotPx + 3, (g) => {
    g.fillStyle(COLOUR.ink, 0.7).fillCircle(0, 0, AIMREAD.dotPx + 1.6);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, AIMREAD.dotPx);
  });
}

export class AimRead {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private _share = 0;
  private _last = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _power: () => number,
  ) {
    bakeAimRead(_scene);
    this._ring = _scene.add
      .image(0, 0, AIMREAD.keys.ring)
      .setDepth(AIMREAD.depth)
      .setVisible(false);
    for (let i = 0; i < AIMREAD.dotMax; i++)
      this._dots.push(
        _scene.add
          .image(0, 0, AIMREAD.keys.dot)
          .setDepth(AIMREAD.depth - 0.05)
          .setScale(BAKED_SCALE)
          .setVisible(false),
      );
  }

  /** One frame: the landing the plan noted (null: none). */
  show(at: Landing | null, lawn: Lawn): void {
    const now = this._scene.time.now;
    const dt = Math.min(100, now - this._last);
    this._last = now;
    this._share = fadeStep(this._share, !!at, dt);
    if (!at || this._share <= 0) return this._hide();
    const power = this._power();
    const state = cueState(at.locked, power);
    const tint = blockedAt(at.x, at.y) ? COLOUR.softSlate : (heatHook.colour ?? TINT[state]);
    const w = LOW_POWER ? 0 : Math.sin((Math.PI * 2 * now) / AIMREAD.breathMs);
    const half = ringHalf(at.splash, at.u);
    const a = AIMREAD.alpha * this._share;
    // A creature on the landing wears its own brackets: the ring is only there for an open aim point.
    this._ring
      .setVisible(!at.locked)
      .setPosition(at.x, at.y)
      .setScale((half / AIMREAD.bakePx) * BAKED_SCALE * (1 + AIMREAD.breath * w))
      .setTint(tint)
      .setAlpha(a);
    const ground = lawnY(at.u, lawn);
    const shadow = markHalf(at.splash, at.u) * shadowShare() * 0.4;
    const dots = dropDots(at.y, at.locked ? half * 0.6 : half, ground, at.x, shadow);
    this._dots.forEach((d, i) => {
      const p = dots[i];
      if (!p) return void d.setVisible(false);
      d.setVisible(true)
        .setPosition(p.x, p.y)
        .setTint(tint)
        .setAlpha(AIMREAD.dotAlpha * this._share * (1 - 0.5 * (i / dots.length)));
    });
  }

  private _hide(): void {
    this._ring.setVisible(false);
    for (const d of this._dots) d.setVisible(false);
  }

  destroy(): void {
    this._ring.destroy();
    for (const d of this._dots) d.destroy();
  }
}
