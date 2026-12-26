/**
 * The rainbow rain: a soft rainbow fades in across the top of the screen, the screen's edges glow in its
 * colours, and for about eight seconds giant, slow, friendly copies of the place's creatures drift down
 * in rainbow halos, each easy to hit and paying big coins (the director pays). When the rain is over
 * the rainbow fades with a gentle chord. Moved by the scene's update, so it stops with it.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { GIANT_ID_BASE, RAINBOW } from './surprise.data';
import { SURPRISE_ART } from './surpriseArt';
import { giantAt, giantDue } from './surpriseRules';
import { giantChime, rainbowEnd } from './surpriseSound';

type Img = Phaser.GameObjects.Image;

interface Giant {
  readonly body: Img;
  readonly halo: Img;
  readonly hit: Hittable;
  readonly x0: number;
  readonly y0: number;
  readonly phase: number;
  readonly scale: number;
  readonly worth: number;
  ms: number;
  out: boolean;
}

/** A creature picture the rain may copy, and the gold of the creature it is. */
export interface GiantSource {
  readonly key: string;
  readonly frame: string | number | undefined;
  readonly heightPx: number;
  readonly gold: number;
}

export class RainbowRain {
  private readonly _arc: Img;
  private readonly _edges: Img[] = [];
  private readonly _g: Giant[] = [];
  private _ms = 0;
  private _sent = 0;
  private _ending = false;
  private _over = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _source: () => GiantSource | null,
    private readonly _rnd: () => number,
    private readonly _bottom: number,
    private readonly _onPop: (x: number, y: number, worth: number) => void,
  ) {
    const w = view.right - view.left;
    this._arc = _scene.add
      .image(view.centreX, view.top + (view.portrait ? 120 : 70), SURPRISE_ART.arc)
      .setOrigin(0.5, 0)
      .setDepth(RAINBOW.arcDepth)
      .setDisplaySize(w * 0.98, w * 0.98 * (270 / 512) * (view.portrait ? 0.6 : 0.42))
      .setAlpha(0);
    _scene.tweens.add({ targets: this._arc, alpha: RAINBOW.arcAlpha, duration: RAINBOW.arcInMs });
    {
      const h = view.bottom - view.top;
      for (const side of [-1, 1]) {
        const e = _scene.add
          .image(side < 0 ? view.left : view.right, view.centreY, SURPRISE_ART.edge)
          .setOrigin(0, 0.5)
          .setDisplaySize(view.portrait ? 30 : 46, h)
          .setFlipX(side > 0)
          .setDepth(68)
          .setAlpha(0);
        if (side > 0) e.setOrigin(1, 0.5);
        if (!lightFx()) e.setBlendMode(Phaser.BlendModes.ADD);
        this._edges.push(e);
      }
      _scene.tweens.add({
        targets: this._edges,
        alpha: RAINBOW.edgeAlpha,
        duration: RAINBOW.arcInMs,
      });
    }
  }

  /** The rain and its fade are over. */
  get over(): boolean {
    return this._over;
  }

  /** Ms into the rain. */
  get ms(): number {
    return this._ms;
  }

  /** Giants sent so far. */
  get sent(): number {
    return this._sent;
  }

  /** What the water can reach: the giants still floating. */
  hittables(): Hittable[] {
    return this._g.filter((g) => !g.out && g.body.visible).map((g) => g.hit);
  }

  update(dt: number): void {
    if (this._over) return;
    this._ms += dt;
    if (!this._ending && giantDue(this._ms, this._sent)) this._send();
    for (const g of this._g) {
      if (g.out) continue;
      g.ms += dt;
      const p = giantAt(g.x0, g.y0, g.ms, g.phase);
      const breathe = 1 + Math.sin(g.ms / 320) * 0.03;
      g.body
        .setPosition(p.x, p.y)
        .setScale(g.scale * breathe)
        .setRotation(Math.sin(g.ms / 700 + g.phase) * 0.12);
      g.halo.setPosition(p.x, p.y).setRotation(g.ms / 2400);
      g.hit.x = p.x;
      g.hit.y = p.y;
      if (p.y - g.body.displayHeight * 0.2 > this._bottom) this._fade(g);
    }
    if (!this._ending && this._ms >= RAINBOW.ms) this.end();
    if (this._ending && this._g.every((g) => g.out) && this._ms >= RAINBOW.ms + RAINBOW.arcOutMs)
      this._over = true;
  }

  private _send(): void {
    const src = this._source();
    if (!src) return;
    this._sent++;
    const minH = view.portrait ? RAINBOW.minHeightPx[1] : RAINBOW.minHeightPx[0];
    const h = Math.max(minH, src.heightPx * RAINBOW.sizeMul);
    const margin = h * 0.6 + RAINBOW.swayPx;
    // Spread across the width: each one in a different fifth of it.
    const lane = (this._sent * 2 + Math.floor(this._rnd() * 2)) % 5;
    const x0 = view.left + margin + ((view.right - view.left - margin * 2) * (lane + 0.5)) / 5;
    // It fades in just under the HUD's rows and drifts down through the play area.
    const y0 = view.top + (this._bottom - view.top) * RAINBOW.startShare[view.portrait ? 1 : 0];
    const body = this._scene.add.image(x0, y0, src.key, src.frame).setDepth(RAINBOW.depth);
    const scale = h / Math.max(1, body.height);
    body.setScale(scale);
    const halo = this._scene.add
      .image(x0, y0, SURPRISE_ART.halo)
      .setDepth(RAINBOW.depth - 0.01)
      .setScale((h * 1.7) / 128)
      .setAlpha(0.85);
    halo.setBlendMode(Phaser.BlendModes.ADD);
    const i = this._g.length;
    const g: Giant = {
      body,
      halo,
      x0,
      y0,
      phase: this._rnd() * Math.PI * 2,
      scale,
      worth: src.gold,
      ms: 0,
      out: false,
      hit: {
        id: GIANT_ID_BASE - i,
        kind: 'prop',
        x: x0,
        y: y0,
        r: h * RAINBOW.hitShare,
        ref: { hitAt: (x: number, y: number) => this._struck(g, x, y) },
      },
    };
    this._g.push(g);
    body.setAlpha(0);
    this._scene.tweens.add({ targets: body, alpha: 1, duration: 260 });
    giantChime(this._rnd());
  }

  private _struck(g: Giant, x: number, y: number): void {
    if (g.out) return;
    g.out = true;
    this._scene.tweens.add({
      targets: [g.body, g.halo],
      scale: '*=1.35',
      alpha: 0,
      duration: 200,
      ease: 'Quad.Out',
      onComplete: () => {
        g.body.setVisible(false);
        g.halo.setVisible(false);
      },
    });
    this._onPop(x, y, g.worth);
  }

  private _fade(g: Giant): void {
    g.out = true;
    this._scene.tweens.add({
      targets: [g.body, g.halo],
      alpha: 0,
      duration: 500,
      onComplete: () => {
        g.body.setVisible(false);
        g.halo.setVisible(false);
      },
    });
  }

  /** The rain stops: the giants float off, the rainbow fades with a gentle chord. */
  end(): void {
    if (this._ending) return;
    this._ending = true;
    this._ms = Math.max(this._ms, RAINBOW.ms);
    for (const g of this._g) if (!g.out) this._fade(g);
    this._scene.tweens.add({
      targets: [this._arc, ...this._edges],
      alpha: 0,
      duration: RAINBOW.arcOutMs,
    });
    rainbowEnd();
  }

  destroy(): void {
    const all = [this._arc, ...this._edges, ...this._g.flatMap((g) => [g.body, g.halo])];
    this._scene.tweens.killTweensOf(all);
    all.forEach((o) => o.destroy());
  }
}
