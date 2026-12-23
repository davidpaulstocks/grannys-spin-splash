/**
 * One swooper: a big caricature of a musician (a bandleader holding its instrument) flying a planned
 * path across the stage on a gold glow. It starts mute and grumpy, a pencil sketch; each hit makes it
 * play more (it turns to colour, moves wilder, a ring fills round it); full before it leaves means a
 * solo and a flourish exit; miss it and it sulks off. A warning arrow shows where it will enter.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { Hittable } from '../CarnivalFire';
import type { Pt } from './railRules';
import {
  ASSIST_SCALE,
  CHAR_HEIGHT_PER_R,
  CHAR_MAX_WIDTH_SHARE,
  COLOUR_AT,
  FULL_PLAY,
  HITTABLE_INSET,
  MISS_SULK_FROM,
  TRAIL_DOTS,
  TRAIL_GAP_PX,
  WARN_MS,
  WIN_EXIT_SPEED,
} from './swoop.data';
import {
  entryPoint,
  isFull,
  leadPoint,
  playDown,
  playUp,
  swoopAt,
  swoopHitRadius,
  type SwoopPlan,
} from './swoopRules';
import {
  ARROW_HALF,
  ARROW_KEY,
  AURA_BASE_R,
  AURA_KEY,
  bakeSwoopArt,
  drawFillRing,
  motionStrength,
  swooperPose,
  type SwoopMotion,
} from './swooperArt';

const DEPTH = 12;
const GREY = 0x9a9aa6;

export type SwoopPhase = 'warn' | 'fly' | 'done';
export type { SwoopMotion };

export class Swooper {
  phase: SwoopPhase = 'warn';
  play = 0;
  won = false;
  x: number;
  y: number;
  readonly hit: Hittable;
  readonly hitR: number;
  /** Set when the swooper left the stage without a solo (the director says its word). */
  missed = false;
  private _u = 0;
  private _warnMs = WARN_MS;
  private _t = 0;
  private _fadeMs = 0;
  private _retreating = false;
  private _pulse = 0;
  private _roll = 0;
  private _trailAcc = 0;
  private _trailAt = 0;
  private _ringShown = -1;
  private readonly _aura: Phaser.GameObjects.Image;
  private readonly _body: Phaser.GameObjects.Image;
  private readonly _peek: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Graphics;
  private readonly _arrow: Phaser.GameObjects.Image;
  private readonly _trail: Phaser.GameObjects.Image[] = [];
  private readonly _entry: Pt;
  private readonly _fit: number;
  private readonly _hasSketch: boolean;

  constructor(
    _scene: Phaser.Scene,
    readonly plan: SwoopPlan,
    private readonly _keys: { happy: string; sketch: string },
    readonly seat: number | null,
    readonly motion: SwoopMotion,
    private readonly _place: number,
    id: number,
    private readonly _edge: { left: number; right: number },
    ref: unknown,
  ) {
    bakeSwoopArt(_scene);
    this._entry = entryPoint(plan, _edge);
    const start = swoopAt(plan, 0);
    this.x = start.x;
    this.y = start.y;
    this.hitR = swoopHitRadius(plan.r);
    this.hit = { id, kind: 'prop', x: this.x, y: this.y, r: this.hitR, ref };
    this._hasSketch = _scene.textures.exists(_keys.sketch);
    this._aura = _scene.add
      .image(0, 0, AURA_KEY)
      .setBlendMode('ADD')
      .setDepth(DEPTH - 0.1)
      .setVisible(false);
    this._body = _scene.add
      .image(0, 0, this._hasSketch ? _keys.sketch : _keys.happy)
      .setDepth(DEPTH)
      .setVisible(false);
    this._peek = _scene.add
      .image(0, 0, _keys.happy)
      .setDepth(DEPTH + 0.2)
      .setVisible(false);
    this._ring = _scene.add.graphics().setDepth(DEPTH + 0.3);
    this._arrow = _scene.add
      .image(0, 0, ARROW_KEY)
      .setDepth(DEPTH + 0.3)
      .setVisible(false);
    for (let i = 0; i < TRAIL_DOTS; i++)
      this._trail.push(
        _scene.add
          .image(0, 0, AURA_KEY)
          .setBlendMode('ADD')
          .setDepth(DEPTH - 0.2)
          .setVisible(false),
      );
    const h = plan.r * CHAR_HEIGHT_PER_R;
    const fw = Math.max(1, this._body.frame.width);
    const fh = Math.max(1, this._body.frame.height);
    this._fit = Math.min(h / fh, (h * CHAR_MAX_WIDTH_SHARE) / fw);
    this._draw();
  }

  /** True while it can be struck: flying, unwon, and its centre within the screen. */
  get hittable(): boolean {
    if (this.phase !== 'fly' || this.won || this._retreating) return false;
    const inset = this.plan.r * HITTABLE_INSET;
    return this.x >= this._edge.left + inset && this.x <= this._edge.right - inset;
  }

  /** Progress along the crossing, 0 to 1. */
  get progress(): number {
    return this._u;
  }

  /** The aim assist's entry: where a bomb fired now from `muzzle` would meet it (null when it cannot be hit). */
  assistEntry(muzzle: Pt): { id: number; t: { x: number; y: number; r: number } } | null {
    if (!this.hittable) return null;
    const p = leadPoint(this.plan, this._u, 1 / this.plan.durS, muzzle);
    return { id: this.hit.id, t: { x: p.x, y: p.y, r: this.hitR * ASSIST_SCALE } };
  }

  /** A bolt struck it: it plays more. Returns whether this hit brought it to a full solo. */
  strike(): boolean {
    const was = isFull(this.play);
    this.play = playUp(this.play, this._place);
    this._pulse = 1;
    return !was && isFull(this.play);
  }

  /** The solo: it speeds out with a flourish. */
  win(): void {
    this.won = true;
  }

  /** The boss or the cage's last stand is here: it fades away at once (asked every frame: only the first starts the fade). */
  retreat(): void {
    if (!this._retreating) this._fadeMs = 300;
    this._retreating = true;
  }

  /** One frame. */
  update(dtS: number): void {
    this._t += dtS;
    this._pulse = Math.max(0, this._pulse - dtS * 4);
    if (this._retreating) {
      this._fadeMs -= dtS * 1000;
      if (this._fadeMs <= 0) this.phase = 'done';
      this._draw();
      return;
    }
    if (this.phase === 'warn') {
      this._warnMs = Math.max(0, this._warnMs - dtS * 1000);
      if (this._warnMs === 0) this.phase = 'fly';
      this._draw();
      return;
    }
    if (this.phase !== 'fly') return;
    this._u += (dtS / this.plan.durS) * (this.won ? WIN_EXIT_SPEED : 1);
    this.play = playDown(this.play, dtS);
    const p = swoopAt(this.plan, this._u);
    this._trailAcc += Math.hypot(p.x - this.x, p.y - this.y);
    this.x = p.x;
    this.y = p.y;
    this.hit.x = p.x;
    this.hit.y = p.y;
    if (this._trailAcc >= TRAIL_GAP_PX) this._dropTrail();
    this._roll += dtS * this.plan.dir * (this.won ? 11 : 2 + 6 * motionStrength(this.play));
    if (this._u >= 1) {
      this._u = 1;
      this.phase = 'done';
      this.missed = !this.won;
    }
    this._draw();
  }

  private _dropTrail(): void {
    this._trailAcc = 0;
    const dot = this._trail[this._trailAt % TRAIL_DOTS];
    this._trailAt++;
    if (!dot) return;
    dot.setPosition(this.x, this.y).setVisible(true).setAlpha(0.5);
    dot.setData('life', 1);
  }

  private _drawRing(alpha: number): void {
    const frac = this.phase === 'fly' && !this.won ? Math.min(1, this.play / FULL_PLAY) : 0;
    const shown = Math.round(frac * 200);
    if (shown === this._ringShown && alpha === 1) return;
    this._ringShown = shown;
    drawFillRing(this._ring, this.hitR * 1.15, frac, alpha);
  }

  private _draw(): void {
    const r = this.plan.r;
    const warn = this.phase === 'warn';
    const flying = this.phase === 'fly' || this._retreating;
    const alpha = this._retreating ? Math.max(0, this._fadeMs / 300) : 1;
    const sad =
      !this.won && this._u > MISS_SULK_FROM ? (this._u - MISS_SULK_FROM) / (1 - MISS_SULK_FROM) : 0;
    const colourful = this.play >= COLOUR_AT || this.won;
    const pose = swooperPose(
      this.motion,
      this._t,
      this._roll,
      this.plan.dir,
      this.won,
      this.play,
      sad,
    );
    const hop = 1 + 0.22 * this._pulse;
    const useSketch = this._hasSketch && (sad > 0 || !colourful);
    this._body
      .setTexture(useSketch ? this._keys.sketch : this._keys.happy)
      .setPosition(this.x, this.y + pose.dy)
      .setVisible(flying)
      .setAlpha(alpha)
      .setRotation(pose.rot + sad * 0.35)
      .setScale(this._fit * pose.sx * hop, this._fit * pose.sy * hop * (1 - 0.12 * sad));
    if (!this._hasSketch && !colourful) this._body.setTint(GREY);
    else this._body.clearTint();
    const pulse = 1 + 0.07 * Math.sin(this._t * 9) + (this.won ? 0.25 : 0);
    const charge = 0.35 + 0.65 * Math.min(1, this.play / FULL_PLAY);
    this._aura
      .setPosition(this.x, this.y)
      .setScale(BAKED_SCALE * ((r * 1.5) / AURA_BASE_R) * pulse)
      .setAlpha(alpha * charge * 0.7)
      .setVisible(flying);
    this._ring.setPosition(this.x, this.y).setVisible(flying);
    this._drawRing(alpha);
    this._arrow.setVisible(warn && !this._retreating);
    this._peek.setVisible(warn && !this._retreating);
    if (warn) {
      const f = 1 - this._warnMs / WARN_MS;
      const dir = this.plan.dir;
      const ex = dir > 0 ? this._edge.left + ARROW_HALF + 12 : this._edge.right - ARROW_HALF - 12;
      this._arrow
        .setPosition(ex + dir * 10 * Math.sin(this._t * 14), this._entry.y)
        .setScale(BAKED_SCALE * (2.1 + 0.25 * Math.sin(this._t * 14)) * (0.75 + 0.25 * f))
        .setFlipX(dir < 0)
        .setAlpha(0.6 + 0.4 * Math.sin(this._t * 14) ** 2);
      const peekH = r * 1.3 * (0.6 + 0.4 * f);
      this._peek
        .setPosition(ex + dir * (ARROW_HALF + peekH * 0.5), this._entry.y - 6)
        .setScale(peekH / Math.max(1, this._peek.frame.height))
        .setAlpha(0.35 + 0.65 * f)
        .setRotation(0.12 * Math.sin(this._t * 12));
    }
    for (const dot of this._trail) {
      if (!dot.visible) continue;
      const life = (dot.getData('life') as number) - 0.045;
      dot.setData('life', life);
      if (life <= 0) dot.setVisible(false);
      else dot.setScale(BAKED_SCALE * ((r * 0.5) / AURA_BASE_R) * life).setAlpha(0.5 * life);
    }
  }

  /** Where the sulk word floats: at the edge the swooper left by. */
  exitPoint(): Pt {
    const x = this.plan.dir > 0 ? this._edge.right - 70 : this._edge.left + 70;
    return { x, y: this.y };
  }

  destroy(): void {
    for (const o of [this._aura, this._body, this._peek, this._ring, this._arrow, ...this._trail])
      o.destroy();
  }
}
