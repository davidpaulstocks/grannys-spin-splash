/**
 * Scrolling the map by hand, along either axis: a drag or swipe moves it with inertia, the ends
 * give a little and spring back, the mouse wheel scrolls it (a vertical wheel scrolls a sideways
 * map sideways), and a press that barely moves is a tap, handed to the scene with where it fell.
 * A press that lands on a control (a button, a card) belongs to the control and does not scroll.
 * The maths is `mapRules.ts` and `ui/swipe/swipeScroll.ts`; this only listens and moves.
 */

import Phaser from 'phaser';

import { flingAfter, flingStart, isTap } from '../../ui/swipe/swipeScroll';
import { dragScroll, springBack } from './mapRules';

/** How much of the finger's newest speed is taken at each move; the rest is the speed so far. */
const SPEED_BLEND = 0.6;
/** One notch of the wheel moves the map by what the wheel reports, times this. */
const WHEEL_GAIN = 1;

export interface MapScrollConfig {
  /** True when the map scrolls along x (the wide map), false along y. */
  readonly wide: boolean;
  /** The scroll at the map's far end, and how far before zero it may be scrolled (its near end is -lead). */
  readonly max: () => number;
  readonly lead: number;
  /** The scroll changed. */
  readonly onScroll: (offset: number) => void;
  /** A press that did not move came up at this world point. */
  readonly onTap: (worldX: number, worldY: number) => void;
  /** The map started or stopped being dragged by hand. */
  readonly onDrag?: (dragging: boolean) => void;
}

interface Drag {
  readonly id: number;
  readonly startX: number;
  readonly startY: number;
  lastPos: number;
  lastTime: number;
}

export class MapScroll {
  private _offset = 0;
  private _speed = 0;
  private _drag: Drag | null = null;
  private _dragging = false;
  private _glide: Phaser.Tweens.Tween | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _config: MapScrollConfig,
  ) {
    const input = _scene.input;
    input.on(Phaser.Input.Events.POINTER_DOWN, this._onDown, this);
    input.on(Phaser.Input.Events.POINTER_MOVE, this._onMove, this);
    input.on(Phaser.Input.Events.POINTER_UP, this._onUp, this);
    input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._onUp, this);
    input.on(Phaser.Input.Events.POINTER_WHEEL, this._onWheel, this);
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._onUpdate, this);
  }

  /** How far the map is scrolled now (may be a little past an end while it is pulled). */
  get offset(): number {
    return this._offset - this._config.lead;
  }

  /** Jumps to `offset` (kept inside the map), or glides there. */
  scrollTo(offset: number, animate = false): void {
    this._glide?.stop();
    this._speed = 0;
    const to = Math.min(this._limit(), Math.max(0, offset + this._config.lead));
    if (!animate) {
      this._set(to);
      return;
    }
    const state = { v: this._offset };
    this._glide = this._scene.tweens.add({
      targets: state,
      v: to,
      duration: 420,
      ease: 'Quad.InOut',
      onUpdate: () => this._set(state.v),
    });
  }

  /** Stops listening. */
  destroy(): void {
    this._glide?.stop();
    const input = this._scene.input;
    input.off(Phaser.Input.Events.POINTER_DOWN, this._onDown, this);
    input.off(Phaser.Input.Events.POINTER_MOVE, this._onMove, this);
    input.off(Phaser.Input.Events.POINTER_UP, this._onUp, this);
    input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._onUp, this);
    input.off(Phaser.Input.Events.POINTER_WHEEL, this._onWheel, this);
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._onUpdate, this);
  }

  private _axis(pointer: Phaser.Input.Pointer): number {
    return this._config.wide ? pointer.worldX : pointer.worldY;
  }

  /** The furthest the internal offset goes: it counts from the near end of the padded map. */
  private _limit(): number {
    return this._config.max() + this._config.lead;
  }

  private _set(offset: number): void {
    this._offset = offset;
    this._config.onScroll(offset - this._config.lead);
  }

  private _onDown(pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (over.length > 0) return;
    this._glide?.stop();
    this._speed = 0;
    this._drag = {
      id: pointer.id,
      startX: pointer.worldX,
      startY: pointer.worldY,
      lastPos: this._axis(pointer),
      lastTime: pointer.event.timeStamp,
    };
  }

  private _onMove(pointer: Phaser.Input.Pointer): void {
    const drag = this._drag;
    if (!drag || pointer.id !== drag.id) return;
    const pos = this._axis(pointer);
    const delta = pos - drag.lastPos;
    const elapsed = Math.max(1, pointer.event.timeStamp - drag.lastTime);
    // Dragging the map toward its start scrolls further in; the finger and the map move together.
    this._speed = this._speed * (1 - SPEED_BLEND) + (-delta / elapsed) * SPEED_BLEND;
    drag.lastPos = pos;
    drag.lastTime = pointer.event.timeStamp;
    if (isTap(pointer.worldX - drag.startX, pointer.worldY - drag.startY)) return;
    if (!this._dragging) {
      this._dragging = true;
      this._config.onDrag?.(true);
    }
    this._set(dragScroll(this._offset, -delta, this._limit()));
  }

  private _onUp(pointer: Phaser.Input.Pointer): void {
    const drag = this._drag;
    if (!drag || pointer.id !== drag.id) return;
    this._drag = null;
    if (this._dragging) {
      this._dragging = false;
      this._config.onDrag?.(false);
    }
    if (isTap(pointer.worldX - drag.startX, pointer.worldY - drag.startY)) {
      this._speed = 0;
      this._config.onTap(drag.startX, drag.startY);
      return;
    }
    this._speed = flingStart(this._speed);
  }

  private _onWheel(
    _pointer: Phaser.Input.Pointer,
    over: Phaser.GameObjects.GameObject[],
    dx: number,
    dy: number,
  ): void {
    if (over.length > 0) return;
    this._glide?.stop();
    this._speed = 0;
    const amount = this._config.wide && Math.abs(dx) > Math.abs(dy) ? dx : dy;
    this._set(Math.min(this._limit(), Math.max(0, this._offset + amount * WHEEL_GAIN)));
  }

  private _onUpdate(_time: number, delta: number): void {
    if (this._drag) return;
    const max = this._limit();
    if (this._offset < 0 || this._offset > max) {
      this._speed = 0;
      this._set(springBack(this._offset, max, delta));
      return;
    }
    if (this._speed === 0) return;
    // A flick that reaches an end carries a little past it, then the spring brings it home.
    this._set(dragScroll(this._offset, this._speed * delta, max));
    this._speed = flingAfter(this._speed, delta);
  }
}
