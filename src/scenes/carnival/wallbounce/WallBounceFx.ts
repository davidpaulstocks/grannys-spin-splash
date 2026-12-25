/**
 * What a side-wall bounce shows and sounds like: a spark and a soft ping at the wall, and, the first
 * bounce of a session, the bomb's way drawn as dots for `WALL.trailMs` (it teaches without a word that
 * the sides bounce). Pooled baked pictures; the light mode skips the spark and draws half the dots.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { playRecipe } from '../ammo/ammoSound';
import type { Bolt } from '../controls/fire.types';
import { PAY_SOUND } from '../launchers/payloads/paySounds.data';
import { bakeWallArt, WALL_ART } from './wallArt';
import { WALL } from './wallBounce.data';
import { trailDots } from './trailRules';

const DEPTH = 44;
const SPARKS = 4;
const PAN_REACH = 0.6;

/** The first bounce of a page session has been taught (the trail shows once). */
let taught = false;

export class WallBounceFx {
  private readonly _sparks: Phaser.GameObjects.Image[] = [];
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private _nextSpark = 0;
  /** The bolt being traced, the dots laid so far, the way since the last dot, and when the trail ends. */
  private _traced: Bolt | null = null;
  private _laid = 0;
  private _since = 0;
  private _lastX = 0;
  private _lastY = 0;
  private _endsAt = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _muzzle: () => { x: number; y: number },
  ) {
    bakeWallArt(_scene);
    for (let i = 0; i < SPARKS; i++)
      this._sparks.push(
        _scene.add
          .image(0, 0, WALL_ART.spark)
          .setDepth(DEPTH + 1)
          .setVisible(false),
      );
    for (let i = 0; i < WALL.trailDots; i++)
      this._dots.push(_scene.add.image(0, 0, WALL_ART.dot).setDepth(DEPTH).setVisible(false));
  }

  /** Bolt `b` has just bounced off the `side` wall, where it now is. */
  bounced(b: Bolt, side: 'left' | 'right'): void {
    const half = Math.max(1, view.width / 2);
    const pan = Math.max(-1, Math.min(1, (b.x - view.centreX) / half)) * PAN_REACH;
    playRecipe(PAY_SOUND.pinballDing, WALL.pingLevel, pan);
    if (!lightFx()) this._spark(b.x, b.y, side);
    if (!taught) this._teach(b);
  }

  private _spark(x: number, y: number, side: 'left' | 'right'): void {
    const s = this._sparks[this._nextSpark++ % SPARKS];
    if (!s) return;
    this._scene.tweens.killTweensOf(s);
    s.setPosition(x, y)
      .setVisible(true)
      .setAlpha(1)
      .setScale(BAKED_SCALE * 0.5);
    s.setAngle(side === 'left' ? 0 : 30);
    this._scene.tweens.add({
      targets: s,
      scale: BAKED_SCALE * 1.2,
      alpha: 0,
      duration: WALL.sparkMs,
      ease: 'Quad.Out',
      onComplete: () => s.setVisible(false),
    });
  }

  /** The first bounce: dots along the way from the muzzle to the wall, then after the bomb as it flies on. */
  private _teach(b: Bolt): void {
    taught = true;
    const m = this._muzzle();
    const gap = this._gap();
    for (const p of trailDots(m.x, m.y, b.x, b.y, gap, Math.floor((this._dots.length * 2) / 3)))
      this._lay(p.x, p.y);
    this._traced = b;
    this._lastX = b.x;
    this._lastY = b.y;
    this._since = 0;
    this._endsAt = this._scene.time.now + WALL.trailMs;
  }

  private _gap(): number {
    return WALL.trailGapPx * (lightFx() ? 2 : 1);
  }

  private _lay(x: number, y: number): void {
    const d = this._dots[this._laid];
    if (!d) return;
    this._laid++;
    d.setPosition(x, y).setVisible(true).setAlpha(0.9).setScale(BAKED_SCALE);
  }

  /** Each frame: the traced bomb lays dots on; at the end every dot fades away. */
  update(): void {
    if (this._laid === 0) return;
    const now = this._scene.time.now;
    const b = this._traced;
    if (b && b.alive && now < this._endsAt) {
      this._since += Math.hypot(b.x - this._lastX, b.y - this._lastY);
      this._lastX = b.x;
      this._lastY = b.y;
      if (this._since >= this._gap()) {
        this._since = 0;
        this._lay(b.x, b.y);
      }
    } else this._traced = null;
    const left = this._endsAt - now;
    const fade = Math.max(0, Math.min(1, left / (WALL.trailMs * 0.35)));
    for (let i = 0; i < this._laid; i++) this._dots[i]?.setAlpha(0.9 * fade);
    if (left <= 0) this._clearTrail();
  }

  private _clearTrail(): void {
    for (const d of this._dots) d.setVisible(false);
    this._laid = 0;
    this._traced = null;
  }

  destroy(): void {
    for (const s of this._sparks) {
      this._scene.tweens.killTweensOf(s);
      s.destroy();
    }
    for (const d of this._dots) d.destroy();
  }
}

/** For tests and the debug hook: lets the trail show again. */
export function resetWallTeach(): void {
  taught = false;
}
