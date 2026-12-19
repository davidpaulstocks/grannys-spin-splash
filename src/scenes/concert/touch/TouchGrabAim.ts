/**
 * Grab-the-gun aiming for a phone: a touch down in the lower part of the screen grabs the gun and
 * dragging swings it, relative to the thumb (an arcade turret), so the finger stays by the gun and
 * never covers the target. The crosshair follows the drag with no inertia, is kept to the wall plus
 * one instrument radius, and shows a soft glow on the gun while held. A quick tap in the zone is a
 * squirt at the current aim. Before the first drag a finger on the wall still aims by itself
 * (lifted above the finger; see ConcertTouch).
 */

import Phaser from 'phaser';

import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { isTapPress } from '../../../utils/tapPress';
import { view } from '../../../utils/view';
import { pageSearch } from '../../../systems/testSave';
import type { ConcertKit } from '../concertKit.types';
import {
  GRAB_MIN_DT_MS,
  GRAB_TAP_FIRE_MS,
  GRAB_USED_PX,
  GRIP_LIFT_PX,
  GRAB_ZONE_SHARE,
  GRIP_GLOW_ALPHA,
  SPEED_DECAY_MS,
  START_Y_SHARE,
} from './touch.data';
import {
  assistGoal,
  gainForSpeed,
  springStep,
  travelDirection,
  type AssistLock,
  type Spring,
} from './touchFeel';
import { assistDiscs, wallBox } from './grabTargets';
import { AimReturn, returnModeFor } from './springRules';
import { grabStep, inGrabZone, type Pt } from './touchRules';

const GLOW_KEY = 'concert-grip-glow';
export class TouchGrabAim {
  private readonly _glow: Phaser.GameObjects.Image;
  private _id = -1;
  private _last: Pt = { x: 0, y: 0 };
  private _downAt = 0;
  private _downPt: Pt = { x: 0, y: 0 };
  private _dragged = 0;
  private _target: Pt | null = null;
  private _cursor: Pt = { x: 0, y: 0 };
  private _sx: Spring = { pos: 0, vel: 0 };
  private _sy: Spring = { pos: 0, vel: 0 };
  private _lastMoveAt = 0;
  private _speed = 0;
  private _travel: Pt | null = null;
  private _lock: AssistLock | null = null;
  private _used = false;
  private _steering = false;
  /** True from the first eased frame of a return until the next touch: the aim is left exactly where it settled. */
  private _returned = false;
  private _thumbAt: Pt = { x: 0, y: 0 };
  private readonly _return = new AimReturn();
  private readonly _mode = returnModeFor(pageSearch());
  /** Set when a quick tap in the zone asks for a squirt at the current aim. */
  tapped = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _wanted: () => boolean,
    private readonly _onUsed: () => void,
    private readonly _thumb = false,
  ) {
    const scene = _kit.scene;
    bakeGraphics(scene, GLOW_KEY, 90, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 0.25).fillCircle(0, 0, 88);
      g.fillStyle(COLOUR.sunnyGold, 0.35).fillCircle(0, 0, 62);
    });
    this._glow = addBaked(scene, GLOW_KEY).setDepth(39).setVisible(false);
    _kit.input.stickRegion = (x, y) => this._wanted() && this._inZone(x, y);
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this._down, this);
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, this._move, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this._up, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._up, this);
  }

  /** True while a thumb is down on the gun (the one-thumb control's trigger). */
  get held(): boolean {
    return this._id >= 0;
  }

  /** True once the gun has been dragged (this session). */
  get used(): boolean {
    return this._used;
  }

  /** The aim-return mode in force (`none`, `half` or `full`). */
  get returnMode(): string {
    return this._mode;
  }

  /** How far the held thumb is from where it went down (zero when no thumb is down): the rubber-band stick's pull. */
  get thumbOffset(): Pt {
    return this._id >= 0
      ? { x: this._thumbAt.x - this._downPt.x, y: this._thumbAt.y - this._downPt.y }
      : { x: 0, y: 0 };
  }

  /** A bare-wall tap on the grabbed gun's wall: the aim goes to the point tapped, whatever the aim return was doing. */
  aimAt(at: Pt): void {
    if (!this._used || !this._wanted()) return;
    this._return.cancel();
    this._returned = false;
    const box = wallBox(this._kit);
    const p = {
      x: Math.min(box.right, Math.max(box.left, at.x)),
      y: Math.min(box.bottom, Math.max(box.top, at.y)),
    };
    this._target = p;
    this._cursor = { ...p };
    this._sx = { pos: p.x, vel: 0 };
    this._sy = { pos: p.y, vel: 0 };
    this._lock = null;
    this._kit.input.setAimOverride(p, false);
  }

  /** The point the aim rests at: the wall's middle, where the first grab starts. */
  private _rest(): Pt {
    const box = wallBox(this._kit);
    return { x: view.centreX, y: box.top + (box.bottom - box.top) * START_Y_SHARE };
  }

  /** The gun's place: the centre of the grab ring. */
  get grip(): Pt {
    return { x: view.centreX, y: view.bottom - GRIP_LIFT_PX };
  }

  /** Lets go of the grab (a cancelled touch, the page hidden): nothing stays held. */
  release(): void {
    this._id = -1;
  }

  /** A place in the grab zone where the hint hand drags the gun. */
  get gunSpot(): Pt {
    return { x: view.centreX, y: view.bottom - (view.bottom - view.top) * (GRAB_ZONE_SHARE / 2) };
  }

  private _inZone(x: number, y: number): boolean {
    return (
      inGrabZone(y, view.top, view.bottom, GRAB_ZONE_SHARE) && x >= view.left && x <= view.right
    );
  }

  private _down(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (this._id >= 0 || !p.wasTouch || over.length > 0 || !this._wanted()) return;
    if (!this._inZone(p.worldX, p.worldY)) return;
    this._id = p.id;
    // A new touch ends any return at once: it grabs the gun where the gun is now.
    this._return.cancel();
    this._returned = false;
    this._thumbAt = { x: p.worldX, y: p.worldY };
    this._last = { x: p.worldX, y: p.worldY };
    this._downPt = { ...this._last };
    this._downAt = this._kit.scene.time.now;
    this._lastMoveAt = performance.now();
    this._speed = 0;
    this._travel = null;
    this._dragged = 0;
    // One thumb: the first touch on the gun is already the grab and the trigger, no drag needed first.
    if (this._thumb && !this._used) {
      this._used = true;
      this._onUsed();
    }
    const kit = this._kit;
    const box = wallBox(this._kit);
    if (this._target === null) {
      const hand = kit.input.hasAimed() ? kit.fire.hand : null;
      this._cursor = hand ?? {
        x: view.centreX,
        y: box.top + (box.bottom - box.top) * START_Y_SHARE,
      };
      this._target = { ...this._cursor };
      this._sx = { pos: this._cursor.x, vel: 0 };
      this._sy = { pos: this._cursor.y, vel: 0 };
    }
  }

  private _move(p: Phaser.Input.Pointer): void {
    if (p.id !== this._id || !this._target) return;
    this._thumbAt = { x: p.worldX, y: p.worldY };
    const now = this._kit.scene.time.now;
    const move = { x: p.worldX - this._last.x, y: p.worldY - this._last.y };
    const since = now - this._downAt;
    const stamp = performance.now();
    const dt = Math.max(GRAB_MIN_DT_MS, stamp - this._lastMoveAt);
    this._lastMoveAt = stamp;
    const instant = Math.hypot(move.x, move.y) / dt;
    const next = grabStep(this._target, move, since, wallBox(this._kit), gainForSpeed(instant));
    if (next !== this._target) {
      this._speed = instant;
      // A slow last move keeps the direction the thumb was heading, so the landing is still helped.
      this._travel =
        travelDirection({ x: next.x - this._target.x, y: next.y - this._target.y }, instant) ??
        this._travel;
    }
    // A move ignored at pickup is not lost track of: only a taken move advances the thumb's place.
    if (next !== this._target) {
      this._target = next;
      this._last = { x: p.worldX, y: p.worldY };
    }
    this._dragged = Math.max(
      this._dragged,
      Math.hypot(p.worldX - this._downPt.x, p.worldY - this._downPt.y),
    );
    if (!this._used && this._dragged > GRAB_USED_PX) {
      this._used = true;
      this._onUsed();
    }
  }

  private _up(p: Phaser.Input.Pointer): void {
    if (p.id !== this._id) return;
    const ms = this._kit.scene.time.now - this._downAt;
    const tap = isTapPress(ms, this._dragged);
    if (tap) this.tapped = true;
    this._id = -1;
    // One thumb: after the lift (and the squirt a tap asks for) the aim eases back toward rest.
    if (this._thumb && this._used && this._target) {
      const now = this._kit.scene.time.now;
      this._return.start(
        this._mode,
        this._target,
        this._rest(),
        tap ? now + GRAB_TAP_FIRE_MS : now,
      );
    }
  }

  /** Each frame: the crosshair catches up with the thumb; the input is told who steers; the glow follows the grab. */
  update(delta: number): void {
    const input = this._kit.input;
    const on = this._wanted();
    const steering = on && this._used;
    input.touchSteers = steering;
    const held = this._id >= 0;
    const muzzle = this._kit.gunSprite.getNozzleWorldPosition();
    this._glow
      .setVisible(on && held)
      .setAlpha(GRIP_GLOW_ALPHA)
      .setPosition((muzzle.x + view.centreX) / 2, (muzzle.y + view.bottom) / 2 + 40);
    if (!steering || !this._target) {
      if (this._steering) input.setAimOverride(null, false);
      this._steering = false;
      return;
    }
    this._steering = true;
    this._speed *= Math.exp(-delta / SPEED_DECAY_MS);
    const now = this._kit.scene.time.now;
    const eased = held ? null : this._return.sample(now);
    if (eased) this._returned = true;
    if (eased) {
      // Returning: the aim is led by the return alone (no pull onto an instrument it passes over).
      this._target = eased;
      this._travel = null;
      this._speed = 0;
    }
    const { goal, lock } =
      eased || this._returned
        ? { goal: this._target, lock: null }
        : assistGoal(
            this._target,
            this._travel,
            this._speed,
            assistDiscs(this._kit),
            this._lock,
            now,
          );
    this._lock = lock;
    this._sx = springStep(this._sx, goal.x, delta);
    this._sy = springStep(this._sy, goal.y, delta);
    this._cursor = { x: this._sx.pos, y: this._sy.pos };
    input.setAimOverride(this._cursor, held);
  }

  destroy(): void {
    const scene = this._kit.scene;
    scene.input.off(Phaser.Input.Events.POINTER_DOWN, this._down, this);
    scene.input.off(Phaser.Input.Events.POINTER_MOVE, this._move, this);
    scene.input.off(Phaser.Input.Events.POINTER_UP, this._up, this);
    scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._up, this);
    this._kit.input.stickRegion = null;
    this._kit.input.touchSteers = false;
    this._glow.destroy();
  }
}
