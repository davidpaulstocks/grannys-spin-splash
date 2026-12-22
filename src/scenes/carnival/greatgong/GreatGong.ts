/**
 * The Great Gong: the owner's painted gong in its carved stand, floating across the stage on a gold
 * glow with nothing holding it up, swaying and slowly turning like a sail. Hit it anywhere on its face.
 * Struck, it squashes, shines and rings, then drifts on and fades; missed, it just glides off.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { Hittable } from '../CarnivalFire';
import type { Pt } from '../rails/railRules';
import { leadPoint, swoopAt, type SwoopPlan } from '../rails/swoopRules';
import { ARROW_HALF, ARROW_KEY, AURA_BASE_R, AURA_KEY, bakeSwoopArt } from '../rails/swooperArt';
import { TRAIL_DOTS, TRAIL_GAP_PX } from '../rails/swoop.data';
import { gongTexture } from './greatGongArt';
import {
  GG_AFTER_SPEED,
  GG_ASSIST_SCALE,
  GG_FADE_MS,
  GG_ID,
  GG_PICTURE_H_PER_R,
  GG_WARN_MS,
} from './greatGong.data';
import { discRadius, gongHitRadius, humLevel } from './greatGongRules';

const DEPTH = 13;

export type GongPhase = 'warn' | 'fly' | 'done';

export class GreatGong {
  phase: GongPhase = 'warn';
  struck = false;
  x: number;
  y: number;
  readonly hit: Hittable;
  readonly hitR: number;
  private _u = 0;
  private _t = 0;
  private _warnMs = GG_WARN_MS;
  private _afterMs = 0;
  private _ring = 0;
  private _retreatMs = -1;
  private _trailAcc = 0;
  private _trailAt = 0;
  private readonly _R: number;
  private _fit: number;
  private _key: string;
  private readonly _scene: Phaser.Scene;
  private readonly _body: Phaser.GameObjects.Image;
  private readonly _shine: Phaser.GameObjects.Image;
  private readonly _aura: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private readonly _trail: Phaser.GameObjects.Image[] = [];

  constructor(
    scene: Phaser.Scene,
    readonly plan: SwoopPlan,
    private readonly _edge: { left: number; right: number },
    ref: unknown,
  ) {
    bakeSwoopArt(scene);
    const start = swoopAt(plan, 0);
    this.x = start.x;
    this.y = start.y;
    this._R = discRadius(plan);
    this.hitR = gongHitRadius(this._R);
    this.hit = { id: GG_ID, kind: 'prop', x: this.x, y: this.y, r: this.hitR, ref };
    this._scene = scene;
    this._key = gongTexture(scene);
    this._fit = this._fitFor(this._key);
    const key = this._key;
    this._aura = scene.add
      .image(0, 0, AURA_KEY)
      .setBlendMode('ADD')
      .setDepth(DEPTH - 0.1)
      .setVisible(false);
    this._body = scene.add.image(0, 0, key).setDepth(DEPTH).setVisible(false);
    this._shine = scene.add
      .image(0, 0, key)
      .setBlendMode('ADD')
      .setDepth(DEPTH + 0.1)
      .setVisible(false)
      .setAlpha(0);
    this._arrow = scene.add
      .image(0, 0, ARROW_KEY)
      .setDepth(DEPTH + 0.3)
      .setVisible(false);
    for (let i = 0; i < TRAIL_DOTS; i++)
      this._trail.push(
        scene.add
          .image(0, 0, AURA_KEY)
          .setBlendMode('ADD')
          .setDepth(DEPTH - 0.2)
          .setVisible(false),
      );
    this._draw();
  }

  private _fitFor(key: string): number {
    return (this._R * GG_PICTURE_H_PER_R) / Math.max(1, this._scene.textures.getFrame(key).height);
  }

  /** Swaps in the painted picture the moment it has loaded (the stand-in shows until then). */
  private _checkPicture(): void {
    const key = gongTexture(this._scene);
    if (key === this._key) return;
    this._key = key;
    this._fit = this._fitFor(key);
    this._body.setTexture(key);
    this._shine.setTexture(key);
  }

  /** The side it enters from: -1 left, 1 right (for the warning's panning). */
  get entrySide(): number {
    return -this.plan.dir;
  }

  /** True while a bolt can strike it: in flight, unstruck, its centre on screen. */
  get hittable(): boolean {
    return (
      this.phase === 'fly' &&
      !this.struck &&
      this._retreatMs < 0 &&
      this.x >= this._edge.left &&
      this.x <= this._edge.right
    );
  }

  /** Where the aim assist should pull to (where a bomb fired now would meet it), or null. */
  assistEntry(muzzle: Pt): { id: number; t: { x: number; y: number; r: number } } | null {
    if (!this.hittable) return null;
    const p = leadPoint(this.plan, this._u, 1 / this.plan.durS, muzzle);
    return { id: GG_ID, t: { x: p.x, y: p.y, r: this.hitR * GG_ASSIST_SCALE } };
  }

  /** How loud the hum is now (0 to 1), and where it sits across the stereo field. */
  get hum(): { level: number; pan: number } {
    const span = (this._edge.right - this._edge.left) / 2;
    const level = this.phase === 'fly' && !this.struck ? humLevel(this._u) : 0;
    return { level, pan: span > 0 ? (this.x - (this._edge.left + span)) / span : 0 };
  }

  /** It has been struck: it squashes, shines and drifts on. */
  strike(): void {
    this.struck = true;
    this._afterMs = GG_FADE_MS;
    this._ring = 1;
  }

  /** The boss or the cage is here: it fades at once. */
  retreat(): void {
    if (this._retreatMs < 0) this._retreatMs = 300;
  }

  /** One frame. */
  update(dtS: number): void {
    this._t += dtS;
    this._checkPicture();
    this._ring = Math.max(0, this._ring - dtS * 0.9);
    if (this._retreatMs >= 0) {
      this._retreatMs -= dtS * 1000;
      if (this._retreatMs <= 0) this.phase = 'done';
    } else if (this.phase === 'warn') {
      this._warnMs = Math.max(0, this._warnMs - dtS * 1000);
      if (this._warnMs === 0) this.phase = 'fly';
    } else if (this.phase === 'fly') {
      this._u += (dtS / this.plan.durS) * (this.struck ? GG_AFTER_SPEED : 1);
      if (this.struck) {
        this._afterMs -= dtS * 1000;
        if (this._afterMs <= 0) this.phase = 'done';
      }
      const p = swoopAt(this.plan, this._u);
      this._trailAcc += Math.hypot(p.x - this.x, p.y - this.y);
      this.x = p.x;
      this.y = p.y;
      this.hit.x = p.x;
      this.hit.y = p.y;
      if (this._trailAcc >= TRAIL_GAP_PX) this._dropTrail();
      if (this._u >= 1) {
        this._u = 1;
        this.phase = 'done';
      }
    }
    this._draw();
  }

  private _dropTrail(): void {
    this._trailAcc = 0;
    const dot = this._trail[this._trailAt++ % TRAIL_DOTS];
    if (!dot) return;
    dot.setPosition(this.x, this.y).setVisible(true).setAlpha(0.5).setData('life', 1);
  }

  private _draw(): void {
    const warn = this.phase === 'warn' && this._retreatMs < 0;
    const flying = this.phase === 'fly' || this._retreatMs >= 0;
    const fade =
      this._retreatMs >= 0
        ? Math.max(0, this._retreatMs / 300)
        : this.struck
          ? Math.max(0, Math.min(1, this._afterMs / (GG_FADE_MS * 0.6)))
          : 1;
    // A sail's sway and slow turn: it rocks, and narrows now and then as if turning edge-on a little.
    const turn = 0.84 + 0.16 * Math.abs(Math.cos(this._t * 0.6));
    const rock = 0.14 * Math.sin(this._t * 0.95) + 0.05 * Math.sin(this._t * 2.1);
    const bob = 7 * Math.sin(this._t * 1.7);
    const ring = this._ring;
    const shake = ring * 0.05 * Math.sin(this._t * 38);
    const squash = 1 + ring * 0.12 * Math.sin(this._t * 30);
    const sx = this._fit * turn * squash;
    const sy = this._fit / squash;
    this._body
      .setPosition(this.x, this.y + bob)
      .setRotation(rock + shake)
      .setScale(sx, sy)
      .setAlpha(fade)
      .setVisible(flying);
    this._shine
      .setPosition(this.x, this.y + bob)
      .setRotation(rock + shake)
      .setScale(sx, sy)
      .setAlpha(fade * ring * 0.7)
      .setVisible(flying && ring > 0.01);
    const pulse = 1 + 0.07 * Math.sin(this._t * 3) + ring * 0.4;
    this._aura
      .setPosition(this.x, this.y)
      .setScale(BAKED_SCALE * ((this._R * 2.1) / AURA_BASE_R) * pulse)
      .setAlpha(fade * (0.5 + 0.4 * ring))
      .setVisible(flying);
    this._arrow.setVisible(warn);
    if (warn) {
      const f = 1 - this._warnMs / GG_WARN_MS;
      const dir = this.plan.dir;
      const ex = dir > 0 ? this._edge.left + ARROW_HALF + 12 : this._edge.right - ARROW_HALF - 12;
      const ey = Math.max(this.y, 150);
      this._arrow
        .setPosition(ex + dir * 10 * Math.sin(this._t * 12), ey)
        .setScale(BAKED_SCALE * (2.4 + 0.3 * Math.sin(this._t * 12)) * (0.75 + 0.25 * f))
        .setFlipX(dir < 0)
        .setTint(COLOUR.sunnyGold)
        .setAlpha(0.6 + 0.4 * Math.sin(this._t * 12) ** 2);
    }
    for (const dot of this._trail) {
      if (!dot.visible) continue;
      const life = (dot.getData('life') as number) - 0.04;
      dot.setData('life', life);
      if (life <= 0) dot.setVisible(false);
      else
        dot
          .setScale(BAKED_SCALE * ((this._R * 0.6) / AURA_BASE_R) * life)
          .setAlpha(0.45 * life * fade);
    }
  }

  destroy(): void {
    for (const o of [this._body, this._shine, this._aura, this._arrow, ...this._trail]) o.destroy();
  }
}
