/**
 * Grab-the-gun aiming for a phone: a touch down in the lower part of the screen grabs the gun and
 * dragging swings it, relative to the thumb (an arcade turret), so the finger stays by the gun and
 * never covers the target. The crosshair follows the drag with no inertia, is kept to the wall plus
 * one instrument radius, and shows a soft glow on the gun while held. A quick tap in the zone is a
 * squirt at the current aim. Before the first drag a finger on the wall still aims by itself
 * (lifted above the finger; see ConcertTouch).
 */

import Phaser from 'phaser';

import type { VisitorAimPoint } from '../../../entities/visitor/Visitor';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { isTapPress } from '../../../utils/tapPress';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import {
  GRAB_MIN_DT_MS,
  GRAB_USED_PX,
  GRIP_LIFT_PX,
  GRAB_ZONE_SHARE,
  GRIP_GLOW_ALPHA,
  SPEED_DECAY_MS,
  START_Y_SHARE,
  WALL_BOX_GROW,
} from './touch.data';
import {
  assistGoal,
  gainForSpeed,
  springStep,
  travelDirection,
  type AssistDisc,
  type AssistLock,
  type Spring,
} from './touchFeel';
import { boxOf, grabStep, inGrabZone, type Box, type Disc, type Pt } from './touchRules';

const GLOW_KEY = 'concert-grip-glow';
/** The chair's id among the assist's discs (instruments have ids from 0). */
const CHAIR_ASSIST_ID = -1;
/** The other ports' id among the assist's discs. */
const PORT_ASSIST_ID = -2;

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

  /** The hittable targets other than instruments: the chair, the blaster crate, the gramophone and the paint droplet. */
  private _ports(): readonly { readonly aimPoints: readonly VisitorAimPoint[] }[] {
    const kit = this._kit;
    return [kit.ghost, kit.crate, kit.gramophone, kit.paint];
  }

  /** The instruments and the empty chair the pull can settle onto. */
  private _discs(): AssistDisc[] {
    const found: AssistDisc[] = this._kit.wall.spinners.map((s) => ({
      id: s.id,
      x: s.x,
      y: s.y,
      r: s.hitRadius,
    }));
    let n = 0;
    for (const port of this._ports()) {
      for (const p of port.aimPoints) {
        found.push({ id: PORT_ASSIST_ID - n++, x: p.x, y: p.y, r: p.aimRadius });
      }
    }
    const chair = this._kit.ghost.spot;
    if (chair) found.push({ id: CHAIR_ASSIST_ID, x: chair.x, y: chair.y, r: chair.radius });
    return found;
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

  /** The wall's box: the instruments and every buy target, grown by an instrument radius. */
  private _box(): Box {
    const kit = this._kit;
    const discs: Disc[] = kit.wall.spinners.map((s) => ({ x: s.x, y: s.y, r: s.def.r * s.scaleX }));
    for (const port of this._ports()) {
      for (const p of port.aimPoints) discs.push({ x: p.x, y: p.y, r: p.aimRadius });
    }
    // The empty chair is a place to aim whether or not it can be bought yet (aimPoints lists it only when it can).
    const chair = kit.ghost.spot;
    if (chair) discs.push({ x: chair.x, y: chair.y, r: chair.radius });
    return (
      boxOf(discs, WALL_BOX_GROW) ?? {
        left: view.left,
        top: view.top,
        right: view.right,
        bottom: view.bottom,
      }
    );
  }

  private _down(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (this._id >= 0 || !p.wasTouch || over.length > 0 || !this._wanted()) return;
    if (!this._inZone(p.worldX, p.worldY)) return;
    this._id = p.id;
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
    const box = this._box();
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
    const now = this._kit.scene.time.now;
    const move = { x: p.worldX - this._last.x, y: p.worldY - this._last.y };
    const since = now - this._downAt;
    const stamp = performance.now();
    const dt = Math.max(GRAB_MIN_DT_MS, stamp - this._lastMoveAt);
    this._lastMoveAt = stamp;
    const instant = Math.hypot(move.x, move.y) / dt;
    const next = grabStep(this._target, move, since, this._box(), gainForSpeed(instant));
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
    if (isTapPress(ms, this._dragged)) this.tapped = true;
    this._id = -1;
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
    const { goal, lock } = assistGoal(
      this._target,
      this._travel,
      this._speed,
      this._discs(),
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
