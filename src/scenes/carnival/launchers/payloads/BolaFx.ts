/**
 * A bola on screen (phase 3; rules in `bola.ts`): a baked bar (two balloons on a water-rope) spins on
 * every bola in flight, as wide as it sweeps; when it meets a big one (a boss, a giant, or a thing
 * with a very big hit circle) it wraps it: the bola stops there and the bar spins round it for `BOLA.wrapHits` more hits,
 * `BOLA.wrapGapS` apart. A small pool of bars (half on a slow phone); nothing is left on screen once a
 * wrap is done.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { cleanOff, laterBolt, type HitAt } from './areaHit';
import { isBig } from './bola';
import { BOLA } from './payload4.data';
import { playPaySound } from './paySound';
import { P3_ART, P3_SIZE, bakePhase3Art } from './phase3Art';

const DEPTH = 46;

interface Bar {
  img: Phaser.GameObjects.Image;
  /** The bola it spins on in flight, or the thing it is wrapped round. */
  bolt: Bolt | null;
  wrap: { id: number; left: number; next: number; bolt: Bolt } | null;
  spin: number;
}

export class BolaFx {
  private readonly _bars: Bar[];

  constructor(
    scene: Phaser.Scene,
    private readonly _hit: HitAt,
  ) {
    bakePhase3Art(scene);
    const n = LOW_POWER ? Math.ceil(BOLA.pool / 2) : BOLA.pool;
    this._bars = Array.from({ length: n }, () => ({
      img: scene.add.image(0, 0, P3_ART.bola).setDepth(DEPTH).setVisible(false),
      bolt: null,
      wrap: null,
      spin: 0,
    }));
  }

  /** Bola `b` met the last thing it hit: a big one is wrapped (the bola stops; two more hits follow). */
  met(b: Bolt, things: readonly Hittable[]): void {
    const load = b.bola;
    if (!load || load.wrapped) return;
    const id = [...b.hits].pop();
    const h = id === undefined ? undefined : things.find((q) => q.id === id);
    if (!h || !isBig(h)) return;
    load.wrapped = true;
    b.pierce = 0;
    b.ricochets = 0;
    const bar = this._bars.find((q) => q.bolt === b) ?? this._bars.find((q) => !q.bolt && !q.wrap);
    if (!bar) return;
    bar.bolt = null;
    bar.wrap = {
      id: h.id,
      left: BOLA.wrapHits,
      next: BOLA.wrapGapS,
      bolt: laterBolt(b),
    };
    playPaySound('bolaWrap', h.x);
  }

  /** One frame: bars spin on bolas in flight and round what they wrapped, wraps hit. `dt` seconds. */
  update(dt: number, bolts: readonly Bolt[], things: readonly Hittable[], tint: number): void {
    for (const b of bolts) {
      if (!b.alive || b.held || !b.bola || b.bola.wrapped) continue;
      if (this._bars.some((q) => q.bolt === b)) continue;
      const free = this._bars.find((q) => !q.bolt && !q.wrap);
      if (free) Object.assign(free, { bolt: b, spin: 0 });
    }
    for (const bar of this._bars) {
      bar.spin += BOLA.spinRadS * dt;
      if (bar.bolt) {
        const b = bar.bolt;
        if (!b.alive || !b.bola || b.bola.wrapped) {
          if (!bar.wrap) this._off(bar);
          continue;
        }
        this._show(bar, b.x, b.y, b.bola.bar, tint);
        continue;
      }
      const w = bar.wrap;
      if (!w) continue;
      const h = things.find((q) => q.id === w.id);
      if (!h) {
        this._off(bar);
        continue;
      }
      this._show(bar, h.x, h.y, Math.max(h.r * 2.4, P3_SIZE.bolaW * 0.6), tint);
      w.next -= dt;
      if (w.next > 0) continue;
      w.next = BOLA.wrapGapS;
      w.left--;
      w.bolt.hits.clear();
      this._hit(h, w.bolt, cleanOff(h.r), h.x, h.y);
      if (w.left <= 0) this._off(bar);
    }
  }

  private _show(bar: Bar, x: number, y: number, width: number, tint: number): void {
    bar.img
      .setPosition(x, y)
      .setRotation(bar.spin)
      .setScale((BAKED_SCALE * width) / P3_SIZE.bolaW)
      .setTint(tint)
      .setVisible(true);
  }

  private _off(bar: Bar): void {
    bar.bolt = null;
    bar.wrap = null;
    bar.img.setVisible(false);
  }

  clear(): void {
    for (const bar of this._bars) this._off(bar);
  }

  destroy(): void {
    for (const bar of this._bars) bar.img.destroy();
  }
}
