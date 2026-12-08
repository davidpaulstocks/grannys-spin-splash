/**
 * Granny on the map: a character about 120 px tall that the player walks about. She is moved by a
 * tapped target, a held finger or pointer, the arrow keys and WASD (`walkRules.ts` does the maths),
 * or led along a path when the scene has something to show. She has three painted poses and no
 * walk cycle, so she waddles with tweens: a rock left and right, a bob, a squash on each footfall,
 * a soft shadow under her feet and a puff of dust on every other step. Standing, she settles to
 * her front pose and breathes. Everything she draws is baked.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import { BAKED_SCALE } from '../../utils/bake';
import type { Point } from './mapRules';
import { DUST_KEY, DUST_RADIUS, SHADOW_KEY } from './placeArt';
import {
  HOLD_STOP_PX,
  HURRY_SCALE,
  REACH_PX,
  directionTo,
  poseFor,
  stepWalk,
  type Bounds,
  type WalkIntent,
  type WalkState,
} from './walkRules';
import { WADDLE_RATE, waddlePose } from './walkExtras';

/** Granny's height on the map, logical px. */
export const WALKER_HEIGHT = 120;
/** She is moving (for her pose and her dust) while her speed ramp is above this. */
const MOVING_RAMP = 0.05;
/** The waddle settles back to standing over this long, ms, and she breathes on a two-second cycle. */
const SETTLE_MS = 160;
const BREATH_MS = 2000;
const BREATH_AMOUNT = 0.02;
/** Dust puffs: how many are pooled, how long a puff lasts, how far it drifts up and how big it grows. */
const DUST_POOL = 6;
const DUST_MS = 420;
const DUST_RISE_PX = 18;
const DUST_GROW = 1.5;
/** A waypoint of a led path is passed within this many px. */
const WAYPOINT_PX = 16;

export class MapWalker {
  private readonly _container: Phaser.GameObjects.Container;
  private readonly _sprite: Phaser.GameObjects.Image;
  private readonly _dust: Phaser.GameObjects.Image[] = [];
  private _nextDust = 0;
  private _state: WalkState;
  private _bounds: Bounds | null = null;
  private _target: Point | null = null;
  private _hurry = false;
  private _held: Point | null = null;
  private _keys: { dirX: number; dirY: number } | null = null;
  private _path: Point[] = [];
  private _onPathDone: (() => void) | null = null;
  private _phase = 0;
  private _rock = 0;
  private _pose: 'front' | 'back' = 'front';
  private _flipX = false;
  private _steps = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    private readonly _grannyId: string,
    start: Point,
  ) {
    this._state = { x: start.x, y: start.y, ramp: 0, dirX: 0, dirY: 1 };
    for (let i = 0; i < DUST_POOL; i++) {
      const puff = _scene.add.image(0, 0, DUST_KEY).setVisible(false).setScale(BAKED_SCALE);
      this._dust.push(puff);
      parent.add(puff);
    }
    const shadow = _scene.add.image(0, 0, SHADOW_KEY).setScale(BAKED_SCALE);
    this._sprite = _scene.add.image(0, 0, SPRITE_KEYS.grannyPose(_grannyId, 'front'));
    this._sprite.setOrigin(0.5, 1);
    this._container = _scene.add.container(start.x, start.y, [shadow, this._sprite]);
    parent.add(this._container);
    this._look('front', false, 1, 1);
  }

  /** Where her feet are, in map space. */
  get position(): Point {
    return { x: this._state.x, y: this._state.y };
  }

  /** Her picture and shadow as one object (the parade is drawn under it). */
  get display(): Phaser.GameObjects.Container {
    return this._container;
  }

  /** The state of her walk (for the camera and the dev tools). */
  get walk(): WalkState {
    return this._state;
  }

  /** True while she is moving. */
  get moving(): boolean {
    return this._state.ramp > MOVING_RAMP;
  }

  /** Which pose she wears and whether it is flipped. */
  get look(): { readonly pose: 'front' | 'back'; readonly flipX: boolean } {
    return { pose: this._pose, flipX: this._flipX };
  }

  /** True while a led path is being walked. */
  get led(): boolean {
    return this._path.length > 0;
  }

  /** Where she may go (null: anywhere). */
  setBounds(bounds: Bounds | null): void {
    this._bounds = bounds;
  }

  /** Walk in a straight line to this spot (null stops). */
  walkTo(target: Point | null): void {
    this._target = target;
    this._hurry = false;
  }

  /** Walk in a straight line to this spot, several times faster (the way back to the next place). */
  hurryTo(target: Point): void {
    this._target = target;
    this._hurry = true;
  }

  /** Keep walking toward a held finger or pointer (null lets go). */
  hold(point: Point | null): void {
    this._held = point;
  }

  /** The arrow or WASD keys held now (null when none are). */
  setKeys(keys: { dirX: number; dirY: number } | null): void {
    this._keys = keys;
  }

  /** Puts her at a spot at once. */
  place(point: Point): void {
    this._state = { ...this._state, x: point.x, y: point.y, ramp: 0 };
    this._target = null;
    this._path = [];
    this._container.setPosition(point.x, point.y);
  }

  /** Leads her along a path whatever the bounds say, then `onDone`. */
  followPath(points: readonly Point[], onDone: () => void): void {
    this._target = null;
    this._held = null;
    this._path = [...points];
    this._onPathDone = onDone;
  }

  /** One frame: moves her as asked and animates her. Returns true if the bounds stopped a walk she was making. */
  update(dtMs: number, timeMs: number): boolean {
    const intent = this._intent();
    if (!this._target || this._held || this._keys || this.led) this._hurry = false;
    const result = stepWalk(
      this._state,
      intent,
      dtMs,
      this.led ? null : this._bounds,
      this._hurry ? HURRY_SCALE : 1,
    );
    this._state = result.state;
    if (result.arrived) this._target = null;
    if (result.blocked) this._target = null;
    if (this.led && this._path.length === 1 && result.arrived) this._finishPath();
    this._animate(dtMs, timeMs);
    return result.blocked;
  }

  destroy(): void {
    this._scene.tweens.killTweensOf(this._dust);
    for (const puff of this._dust) puff.destroy();
    this._dust.length = 0;
    this._container.destroy();
  }

  /** What she is walking toward this frame, if anything: a led path first, then keys, a held finger, then a tapped target. */
  private _intent(): WalkIntent | null {
    const here = this.position;
    if (this.led) {
      while (
        this._path.length > 1 &&
        directionTo(here, this._path[0] as Point).dist < WAYPOINT_PX
      ) {
        this._path.shift();
      }
      const to = directionTo(here, this._path[0] as Point);
      const last = this._path.length === 1;
      return { dirX: to.dirX, dirY: to.dirY, remaining: last ? to.dist : Infinity };
    }
    if (this._keys) {
      this._target = null;
      return { ...this._keys, remaining: Infinity };
    }
    if (this._held) {
      const to = directionTo(here, this._held);
      return to.dist > HOLD_STOP_PX ? { dirX: to.dirX, dirY: to.dirY, remaining: Infinity } : null;
    }
    if (this._target) {
      const to = directionTo(here, this._target);
      if (to.dist <= REACH_PX) {
        this._target = null;
        return null;
      }
      return { dirX: to.dirX, dirY: to.dirY, remaining: to.dist };
    }
    return null;
  }

  private _finishPath(): void {
    const done = this._onPathDone;
    this._path = [];
    this._onPathDone = null;
    done?.();
  }

  /** The waddle, the pose, the shadow's place and the dust. */
  private _animate(dtMs: number, timeMs: number): void {
    const s = this._state;
    this._container.setPosition(s.x, s.y);
    const moving = this.moving;
    const facing = poseFor(s.dirX, s.dirY, moving, this._flipX);
    let squash = 0;
    let bob = 0;
    if (moving) {
      this._phase += (WADDLE_RATE * dtMs * s.ramp) / 1000;
      const w = waddlePose(this._phase);
      this._rock = w.rockDeg;
      bob = w.bobPx;
      squash = w.squash;
      const steps = Math.floor(this._phase / Math.PI);
      if (steps !== this._steps) {
        this._steps = steps;
        if (steps % 2 === 0) this._puff(s.x, s.y);
      }
    } else {
      this._rock *= Math.exp(-dtMs / SETTLE_MS);
      this._phase = Math.round(this._phase / Math.PI) * Math.PI;
    }
    const breath = moving
      ? 1
      : 1 + BREATH_AMOUNT * (0.5 + 0.5 * Math.sin((timeMs / BREATH_MS) * Math.PI * 2));
    this._look(facing.pose, facing.flipX, 1 - squash, breath);
    this._sprite.setAngle(this._rock).setY(-bob);
  }

  /** Wears a pose, flipped or not, at a squash (vertical scale) and a breath. */
  private _look(pose: 'front' | 'back', flipX: boolean, squash: number, breath: number): void {
    if (pose !== this._pose || !this._sprite.texture.key.endsWith(pose)) {
      const key = SPRITE_KEYS.grannyPose(this._grannyId, pose);
      if (this._scene.textures.exists(key)) this._sprite.setTexture(key);
      this._pose = pose;
    }
    this._flipX = flipX;
    const base = WALKER_HEIGHT / Math.max(1, this._sprite.frame.height);
    this._sprite.setFlipX(flipX).setScale(base, base * squash * breath);
  }

  private _puff(x: number, y: number): void {
    const puff = this._dust[this._nextDust++ % this._dust.length];
    if (!puff) return;
    this._scene.tweens.killTweensOf(puff);
    puff
      .setPosition(x, y - DUST_RADIUS / 2)
      .setAlpha(1)
      .setScale(BAKED_SCALE * 0.5)
      .setVisible(true);
    this._scene.tweens.add({
      targets: puff,
      alpha: 0,
      scale: BAKED_SCALE * DUST_GROW,
      y: y - DUST_RISE_PX,
      duration: DUST_MS,
      ease: 'Quad.Out',
      onComplete: () => puff.setVisible(false),
    });
  }
}
