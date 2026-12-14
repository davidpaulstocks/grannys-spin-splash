/**
 * How the player asks Granny to walk: a tap or click on the map (she walks there), a press that is
 * held or dragged (she keeps walking toward the finger or pointer while it is down), and the arrow
 * keys and WASD. A press that begins on a control (a button, a card) belongs to the control and
 * never moves her. This only listens and reports; the scene decides what each ask means.
 */

import Phaser from 'phaser';

import { isTap } from '../../ui/swipe/swipeScroll';
import type { Point } from './mapRules';
import { keyDirection } from './walkRules';

/** A press must last this long, ms, or move past the tap slop, before Granny starts following it. */
const HOLD_AFTER_MS = 160;
/** A press shorter than this, ms, and barely moved, is a tap. */
const TAP_MS = 350;

export interface MapInputConfig {
  /** Turns a point in world (screen) space into a point on the map. */
  readonly toMap: (worldX: number, worldY: number) => Point;
  /** Whether the player may walk now (not during the reveal or once leaving). */
  readonly enabled: () => boolean;
  /** A tap fell at this map point. */
  readonly onTap: (map: Point) => void;
  /** The held pointer's map point, or null when it is let go. */
  readonly onHold: (map: Point | null) => void;
  /** The keys held now, as a unit direction, or null. */
  readonly onKeys: (dir: { dirX: number; dirY: number } | null) => void;
  /** Any press or key at all (even on a control): the player has taken control. */
  readonly onTouch: () => void;
}

interface Press {
  readonly id: number;
  readonly startX: number;
  readonly startY: number;
  readonly startTime: number;
  following: boolean;
}

export class MapInput {
  private _press: Press | null = null;
  /** The on-screen stick's direction while it is pushed (it walks Granny like the keys do). */
  stick: { dirX: number; dirY: number } | null = null;
  /** Where a thumb plants the floating stick: touches there belong to the stick, not the map. */
  stickRegion: ((x: number, y: number) => boolean) | null = null;
  private readonly _keys: Record<string, Phaser.Input.Keyboard.Key> = {};

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _config: MapInputConfig,
  ) {
    const input = _scene.input;
    input.on(Phaser.Input.Events.POINTER_DOWN, this._onDown, this);
    input.on(Phaser.Input.Events.POINTER_MOVE, this._onMove, this);
    input.on(Phaser.Input.Events.POINTER_UP, this._onUp, this);
    input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._onUp, this);
    const keyboard = input.keyboard;
    if (keyboard) {
      Object.assign(
        this._keys,
        keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S', true, false) as Record<
          string,
          Phaser.Input.Keyboard.Key
        >,
      );
      keyboard.on('keydown', this._config.onTouch);
    }
  }

  /** True while a finger or button is held on the map. */
  get holding(): boolean {
    return this._press?.following === true;
  }

  /** Each frame: starts following a press that has been held long enough, and reads the keys. */
  update(timeMs: number): void {
    const press = this._press;
    if (press && !press.following && timeMs - press.startTime >= HOLD_AFTER_MS) {
      this._follow(press);
    }
    const k = this._keys;
    const down = (key: string): boolean => k[key]?.isDown === true;
    this._config.onKeys(
      this._config.enabled()
        ? (keyDirection(
            down('LEFT') || down('A'),
            down('RIGHT') || down('D'),
            down('UP') || down('W'),
            down('DOWN') || down('S'),
          ) ?? this.stick)
        : null,
    );
  }

  /** Stops listening and lets go of the keys. */
  destroy(): void {
    const input = this._scene.input;
    input.off(Phaser.Input.Events.POINTER_DOWN, this._onDown, this);
    input.off(Phaser.Input.Events.POINTER_MOVE, this._onMove, this);
    input.off(Phaser.Input.Events.POINTER_UP, this._onUp, this);
    input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._onUp, this);
    input.keyboard?.off('keydown', this._config.onTouch);
    for (const key of Object.values(this._keys)) input.keyboard?.removeKey(key, true);
  }

  private _follow(press: Press): void {
    press.following = true;
    const pointer = this._scene.input.manager.pointers.find((p) => p.id === press.id);
    if (pointer) this._config.onHold(this._config.toMap(pointer.worldX, pointer.worldY));
  }

  private _onDown(pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    this._config.onTouch();
    if (over.length > 0 || !this._config.enabled()) return;
    if (pointer.wasTouch && this.stickRegion?.(pointer.worldX, pointer.worldY)) return;
    this._press = {
      id: pointer.id,
      startX: pointer.worldX,
      startY: pointer.worldY,
      startTime: this._scene.time.now,
      following: false,
    };
  }

  private _onMove(pointer: Phaser.Input.Pointer): void {
    const press = this._press;
    if (!press || pointer.id !== press.id) return;
    if (press.following) {
      this._config.onHold(this._config.toMap(pointer.worldX, pointer.worldY));
    } else if (!isTap(pointer.worldX - press.startX, pointer.worldY - press.startY)) {
      this._follow(press);
    }
  }

  private _onUp(pointer: Phaser.Input.Pointer): void {
    const press = this._press;
    if (!press || pointer.id !== press.id) return;
    this._press = null;
    const wasHeld = press.following;
    if (wasHeld) this._config.onHold(null);
    const quick = this._scene.time.now - press.startTime < TAP_MS;
    if (!wasHeld && quick && isTap(pointer.worldX - press.startX, pointer.worldY - press.startY)) {
      this._config.onTap(this._config.toMap(press.startX, press.startY));
    }
  }
}
