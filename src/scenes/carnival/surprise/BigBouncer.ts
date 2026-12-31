/**
 * One big surprise on the field: a painted character that bounces across (or a big flapping one that
 * blocks the view), with a warning first (a shadow on the floor, gold chevrons at the edge it comes
 * from). Several splashes burst it, each knocking it back a little so it lingers; the burst flies it off
 * the top of the screen spinning. Moved by the scene's update, so it stops with it. The director pays.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import { BIG_BLOCK, BIG_BOUNCE, BIG_CUE, BIG_EXIT, BIG_ID } from './bigSurprise.data';
import { BIG_ART } from './bigArt';
import { covers, poseAt, progress, type Track } from './bigSurpriseRules';
import type { BigRole } from './bigRoster.data';
import { BIG_SLAM } from '../bigslam/bigSlam.data';
import { bigSlamOn, shoveFor } from '../bigslam/bigSlamRules';

type Img = Phaser.GameObjects.Image;
type State = 'warn' | 'in' | 'flying' | 'gone';

export interface BigHooks {
  /** A splash landed (`left` are still to go). */
  onHit(left: number, x: number, y: number): void;
  /** The last one landed. */
  onBurst(x: number, y: number): void;
  /** It left the far side unbroken. */
  onLeave(x: number, y: number): void;
}

export class BigBouncer {
  private readonly _body: Img;
  private readonly _shadow: Img;
  private readonly _arrow: Img;
  private readonly _hit: Hittable;
  private readonly _scale: number;
  private _ms: number;
  private _knocked = 0;
  /** What the picture shows of `_knocked` (it eases, so a shove glides). */
  private _shown = 0;
  private readonly _slam = bigSlamOn();
  private _punch = 0;
  private _left: number;
  private _state: State = 'warn';

  constructor(
    private readonly _scene: Phaser.Scene,
    key: string,
    private readonly _track: Track,
    widthPx: number,
    hits: number,
    private readonly _hooks: BigHooks,
  ) {
    this._left = hits;
    this._ms = -BIG_CUE.warnMs;
    const body = _scene.add.image(0, 0, key).setDepth(BIG_CUE.depth).setVisible(false);
    this._scale = widthPx / Math.max(1, body.width);
    body.setScale(this._scale).setFlipX(_track.dir < 0);
    this._body = body;
    this._shadow = _scene.add.image(0, 0, BIG_ART.shadow).setDepth(BIG_CUE.shadowDepth).setAlpha(0);
    this._arrow = _scene.add
      .image(0, 0, BIG_ART.arrow)
      .setDepth(BIG_CUE.depth + 0.1)
      .setFlipX(_track.dir < 0)
      .setAlpha(0);
    const share = _track.role === 'bounce' ? BIG_BOUNCE.hitShare : BIG_BLOCK.hitShare;
    this._hit = {
      id: BIG_ID,
      kind: 'prop',
      x: -9999,
      y: -9999,
      r: widthPx * share,
      ref: { hitAt: (x: number, y: number) => this._struck(x, y) },
    };
  }

  get role(): BigRole {
    return this._track.role;
  }

  get done(): boolean {
    return this._state === 'gone';
  }

  /** Where it is now (debug and the block filter). */
  get at(): { x: number; y: number; w: number; h: number } {
    return {
      x: this._body.x,
      y: this._body.y,
      w: this._body.displayWidth,
      h: this._body.displayHeight,
    };
  }

  /** The water can reach it only while it is on screen and whole. */
  hittables(): Hittable[] {
    return this._state === 'in' && this._body.visible ? [this._hit] : [];
  }

  /** Whether a blocker is over the point (so a thing under it cannot be hit through it). */
  shadows(x: number, y: number): boolean {
    if (this._track.role !== 'block' || this._state !== 'in' || !this._body.visible) return false;
    return covers(
      this._body.x,
      this._body.y,
      this._body.displayWidth * 0.45,
      this._body.displayHeight * 0.42,
      x,
      y,
    );
  }

  update(dt: number): void {
    if (this._state === 'gone' || this._state === 'flying') return;
    this._ms += dt;
    this._punch = Math.max(0, this._punch - dt / 160);
    if (this._ms < 0) return this._warn();
    this._state = 'in';
    this._shadow.setAlpha(0);
    this._arrow.setAlpha(0);
    this._shown += (this._knocked - this._shown) * Math.min(1, dt / 90);
    const u = progress(this._track.role, this._ms, this._shown);
    const p = poseAt(this._track, u, this._ms);
    const s = 1 + this._punch * (this._slam ? 0.28 + BIG_SLAM.squash : 0.28);
    this._body
      .setPosition(p.x, p.y)
      .setRotation(p.rot)
      .setScale(this._scale * s, this._scale * s * p.sy)
      .setVisible(true);
    this._hit.x = p.x;
    this._hit.y = p.y;
    const { left, right } = this._track.arena;
    if (u >= 1 && (p.x > right + this._track.half * 0.9 || p.x < left - this._track.half * 0.9)) {
      this._state = 'gone';
      this._hooks.onLeave(this._track.dir > 0 ? view.right - 20 : view.left + 20, p.y);
      this._fade();
    }
  }

  /** The entrance warning: the shadow swells on the floor where it will land, the chevrons flash at its edge. */
  private _warn(): void {
    const t = 1 + this._ms / BIG_CUE.warnMs;
    const { left, right, top, bottom } = this._track.arena;
    const x = this._track.dir > 0 ? left + 70 : right - 70;
    const floor = top + (bottom - top) * BIG_BOUNCE.floorShare;
    const pulse = 0.55 + 0.45 * Math.sin(this._ms / 70);
    this._arrow
      .setPosition(
        this._track.role === 'block' ? x : x,
        this._track.role === 'block' ? top + (bottom - top) * BIG_BLOCK.rowShare : floor - 120,
      )
      .setAlpha(pulse)
      .setScale(1 + 0.15 * pulse);
    this._shadow
      .setPosition(
        this._track.role === 'block' ? view.centreX : x + this._track.dir * 160,
        floor + 10,
      )
      .setScale(((this._track.half * 2.2) / 128) * t, 1.2 * t)
      .setAlpha(0.35 + 0.5 * t);
  }

  private _struck(x: number, y: number): void {
    if (this._state !== 'in') return;
    this._left--;
    // Big slam: a splash shoves it ON along its way (it used to knock it back, so it lingered).
    this._knocked += this._slam
      ? -shoveFor(this._track.role)
      : this._track.role === 'bounce'
        ? BIG_BOUNCE.knockBack
        : BIG_BLOCK.knockBack;
    this._punch = 1;
    if (this._left > 0) return this._hooks.onHit(this._left, x, y);
    this._state = 'flying';
    this._hooks.onBurst(this._body.x, this._body.y);
    const out = this._track.dir * (view.width * 0.5 + this._body.displayWidth);
    const slam = this._slam;
    this._scene.tweens.add({
      targets: this._body,
      y: view.top - this._body.displayHeight,
      x: slam ? this._body.x + out : this._body.x + this._track.dir * 160,
      angle:
        this._body.angle +
        this._track.dir * 360 * (slam ? BIG_SLAM.slamTurns : BIG_EXIT.turns),
      scale: this._scale * (slam ? 0.9 : 0.6),
      duration: slam ? BIG_SLAM.slamMs : BIG_EXIT.flyMs,
      ease: slam ? 'Quad.In' : 'Cubic.In',
      onComplete: () => {
        this._state = 'gone';
        this._body.setVisible(false);
      },
    });
  }

  /** It waves goodbye and fades. */
  private _fade(): void {
    this._scene.tweens.add({
      targets: this._body,
      alpha: 0,
      duration: BIG_EXIT.byeMs,
      onComplete: () => this._body.setVisible(false),
    });
  }

  /** The stage was taken: it is gone at once. */
  scatter(): void {
    this._state = 'gone';
    this._scene.tweens.killTweensOf(this._body);
    this._body.setVisible(false);
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._body);
    this._body.destroy();
    this._shadow.destroy();
    this._arrow.destroy();
  }
}
