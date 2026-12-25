/**
 * One golden creature: a gold copy of one of the place's creatures, a fifth bigger, swooping across the
 * play area on a curve for about four seconds in a soft glow, glinting and tinkling, leaving a trail of
 * sparkles. It is a prop the water can reach; popped, it bursts in gold and coins; missed, it drops a
 * trail of coins as it leaves (a gift: nothing is lost). Moved by the scene's update, so it stops with it.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import type { Hittable } from '../controls/fire.types';
import { GOLD_ART } from './goldenArt';
import { GOLDEN_LOOK as L } from './golden.data';
import { swoopAt, swoopT, type Pt, type SwoopPath } from './goldenRules';
import { goldenTinkle } from './goldenSound';

export const GOLDEN_ID = -8777;
type Img = Phaser.GameObjects.Image;

export class GoldenCreature {
  readonly hit: Hittable;
  private readonly _glow: Img;
  private readonly _rays: Img;
  private readonly _body: Img;
  private readonly _shine: Img;
  private readonly _glint: Img;
  private readonly _trail: Img[] = [];
  private _ms = 0;
  private _trailAt = 0;
  private _glintAt = 300;
  private _tinkleAt = 0;
  private _trailNext = 0;
  private _x = 0;
  private _y = 0;
  private _gone = false;
  private readonly _scale: number;

  constructor(
    private readonly _scene: Phaser.Scene,
    key: string,
    private readonly _path: SwoopPath,
    private readonly _rnd: () => number,
    private readonly _onHit: (x: number, y: number) => void,
  ) {
    const d = L.depth;
    this._glow = _scene.add.image(0, 0, GOLD_ART.glow).setDepth(d - 0.1);
    this._glow.setBlendMode(Phaser.BlendModes.ADD);
    this._rays = _scene.add.image(0, 0, GOLD_ART.rays).setDepth(d - 0.15);
    this._rays.setBlendMode(Phaser.BlendModes.ADD);
    this._body = _scene.add.image(0, 0, key).setDepth(d);
    this._scale = (L.heightPx * L.sizeMul) / Math.max(1, this._body.height);
    this._body.setScale(this._scale).setFlipX(_path.dir < 0);
    // A copy of itself, added on top and breathing: the gold shimmers as it flies.
    this._shine = _scene.add
      .image(0, 0, key)
      .setDepth(d + 0.05)
      .setFlipX(_path.dir < 0);
    this._shine.setBlendMode(Phaser.BlendModes.ADD);
    this._glint = _scene.add
      .image(0, 0, GOLD_ART.sparkle)
      .setDepth(d + 0.1)
      .setVisible(false);
    this._glint.setBlendMode(Phaser.BlendModes.ADD);
    const n = lightFx() ? L.trail[1] : L.trail[0];
    for (let i = 0; i < n; i++) {
      const s = _scene.add
        .image(0, 0, GOLD_ART.sparkle)
        .setDepth(d - 0.2)
        .setVisible(false);
      this._trail.push(s.setBlendMode(Phaser.BlendModes.ADD));
    }
    this.hit = {
      id: GOLDEN_ID,
      kind: 'prop',
      x: _path.a.x,
      y: _path.a.y,
      r: L.heightPx * L.sizeMul * L.hitShare,
      ref: { hitAt: (x: number, y: number) => this._struck(x, y) },
    };
    this._place();
    goldenTinkle(_rnd());
  }

  /** Where it is now. */
  get at(): Pt {
    return { x: this._x, y: this._y };
  }

  /** Popped or flown off. */
  get gone(): boolean {
    return this._gone;
  }

  /** Where it will be `ms` from now (for aiming ahead at it). */
  ahead(ms: number): Pt {
    return swoopAt(this._path, swoopT(this._ms + ms));
  }

  /** On screen and still to be hit. */
  get inPlay(): boolean {
    const t = swoopT(this._ms);
    return !this._gone && t > 0.04 && t < 0.96;
  }

  /** One frame of `dt` ms; returns true the frame it flies off the far side. */
  update(dt: number): boolean {
    if (this._gone) return false;
    this._ms += dt;
    this._place();
    this._sparkle();
    if (this._ms >= this._glintAt) this._doGlint();
    if (this._ms >= this._tinkleAt) {
      this._tinkleAt = this._ms + L.tinkleEveryMs;
      if (this.inPlay) goldenTinkle(this._rnd());
    }
    return swoopT(this._ms) >= 1;
  }

  private _place(): void {
    const t = swoopT(this._ms);
    const p = swoopAt(this._path, t);
    const q = swoopAt(this._path, Math.min(1, t + 0.02));
    this._x = p.x;
    this._y = p.y;
    this.hit.x = p.x;
    this.hit.y = p.y;
    // It leans into its curve and breathes a little as it flies.
    const lean = Math.atan2(q.y - p.y, Math.abs(q.x - p.x) + 1e-3) * 0.45 * this._path.dir;
    const breathe = 1 + Math.sin(this._ms / 140) * 0.035;
    this._body
      .setPosition(p.x, p.y)
      .setRotation(lean)
      .setScale(this._scale * breathe);
    const pulse = 0.78 + 0.22 * Math.sin(this._ms / 110);
    this._glow
      .setPosition(p.x, p.y)
      .setScale((L.heightPx * 2.3 * pulse) / 128)
      .setAlpha(0.8);
  }

  private _sparkle(): void {
    if (this._ms < this._trailAt || this._trail.length === 0) return;
    this._trailAt = this._ms + L.trailEveryMs;
    const s = this._trail[this._trailNext++ % this._trail.length];
    if (!s) return;
    const r = L.heightPx * 0.35;
    const x = this._x - this._path.dir * r * 0.6 + (this._rnd() - 0.5) * r;
    const y = this._y + (this._rnd() - 0.5) * r;
    this._scene.tweens.killTweensOf(s);
    s.setVisible(true)
      .setPosition(x, y)
      .setAlpha(1)
      .setRotation(this._rnd() * Math.PI);
    s.setScale(0.35 + this._rnd() * 0.35);
    this._scene.tweens.add({
      targets: s,
      y: y + 18 + this._rnd() * 22,
      scale: 0.05,
      alpha: 0,
      angle: s.angle + 90,
      duration: 520 + this._rnd() * 260,
      ease: 'Quad.Out',
      onComplete: () => s.setVisible(false),
    });
  }

  private _doGlint(): void {
    this._glintAt = this._ms + L.glintEveryMs;
    const g = this._glint;
    const r = L.heightPx * 0.4;
    this._scene.tweens.killTweensOf(g);
    g.setVisible(true).setScale(0.1).setAlpha(1).setRotation(0);
    const off = { x: (this._rnd() - 0.5) * r, y: -this._rnd() * r * 0.8 };
    const follow = (): void => {
      g.setPosition(this._x + off.x, this._y + off.y);
    };
    follow();
    this._scene.tweens.add({
      targets: g,
      scale: 1.25,
      angle: 45,
      duration: 160,
      yoyo: true,
      ease: 'Sine.InOut',
      onUpdate: follow,
      onComplete: () => g.setVisible(false),
    });
  }

  private _struck(x: number, y: number): void {
    if (this._gone || !this.inPlay) return;
    this._gone = true;
    this._hide();
    this.burst(x, y);
    this._onHit(x, y);
  }

  private _hide(): void {
    for (const o of [this._glow, this._rays, this._body, this._shine, this._glint])
      o.setVisible(false);
  }

  /** The pop: every trail sparkle flung out from (x, y) in a ring. */
  burst(x: number, y: number): void {
    const n = this._trail.length;
    this._trail.forEach((s, i) => {
      const a = (i / n) * Math.PI * 2 + this._rnd() * 0.3;
      const r = L.heightPx * (0.9 + this._rnd() * 0.7);
      this._scene.tweens.killTweensOf(s);
      s.setVisible(true).setPosition(x, y).setAlpha(1).setScale(0.9);
      this._scene.tweens.add({
        targets: s,
        x: x + Math.cos(a) * r,
        y: y + Math.sin(a) * r,
        scale: 0.1,
        alpha: 0,
        angle: 180,
        duration: 520 + this._rnd() * 220,
        ease: 'Cubic.Out',
        onComplete: () => s.setVisible(false),
      });
    });
  }

  /** The points of its last stretch, where an escaped one drops its coins (`n` of them). */
  escapeDrops(n: number): Pt[] {
    const out: Pt[] = [];
    for (let i = 0; i < n; i++)
      out.push(swoopAt(this._path, 0.62 + (0.3 * i) / Math.max(1, n - 1)));
    return out;
  }

  /** Flown off: it hides. */
  leave(): void {
    this._gone = true;
    this._hide();
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._glint, ...this._trail]);
    for (const o of [this._glow, this._rays, this._body, this._shine, this._glint, ...this._trail])
      o.destroy();
  }
}
