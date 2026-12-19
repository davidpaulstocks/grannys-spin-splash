/**
 * A floating thumb-stick (owner, 2026-12-14: "if you press your thumb slightly away from where the
 * joystick actually is, then the joystick appears, almost like it appears upon tap"). A touch that
 * lands in the stick's region, anywhere, plants the ring right under the thumb; dragging pushes the
 * knob inside it, and lifting takes the ring away. The finger is followed by the scene, not by a
 * little zone, so it can wander far past the ring without letting go. Used by the show's aim and
 * the map's walking.
 */

import Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics } from '../utils/bake';
import { COLOUR } from '../utils/colour';
import { fromBottom, keepPlaced, view } from '../utils/view';

const SIZE = 132;
const KNOB = 52;
const DEPTH = 390;
/** The ring is this far from the edge of the screen at least, so a thumb on the edge still has room to push. */
const EDGE = 20;
/** The stick's resting hint: where it waits, drawn faint, until a thumb plants it. */
const HINT_ALPHA = 0.55;

/** What the touch region is: the screen's lower left. */
export function stickRegion(x: number, y: number, clear = 0): boolean {
  const width = view.right - view.left;
  return (
    x < view.left + width * 0.55 &&
    y > view.top + (view.bottom - view.top) * 0.4 &&
    y < view.bottom - clear
  );
}

/** Whatever reads the other touches: it is told where the stick lives so those touches are left alone. */
export interface StickHost {
  stickRegion: ((x: number, y: number) => boolean) | null;
}

export interface FloatingStickDeps {
  readonly scene: Phaser.Scene;
  readonly input: StickHost;
  /** The stick's push, each axis -1 to 1 (length at most 1), every frame it is held; null once let go. */
  readonly onPush: (push: { x: number; y: number } | null) => void;
  /** Whether the stick is wanted at all (a finger in use, a handheld). */
  readonly wanted: () => boolean;
  /** A key for this stick's pictures, so two kinds do not share one. */
  readonly key: string;
  /** Pixels at the bottom kept clear (the map's cards stand there). */
  readonly clear?: number;
  /** Draw the faint resting stick (default true); the map leaves it off so it does not mix with its own pictures. */
  readonly rest?: boolean;
}

export class FloatingStick {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _knob: Phaser.GameObjects.Image;
  private _id = -1;
  private _ox = 0;
  private _oy = 0;
  private _restX = 0;
  private _restY = 0;
  private _shown = true;

  constructor(private readonly _d: FloatingStickDeps) {
    const scene = _d.scene;
    bakeGraphics(scene, `${_d.key}-ring`, SIZE / 2 + 4, (g) => {
      g.fillStyle(COLOUR.ink, 0.22).fillCircle(0, 4, SIZE / 2);
      g.fillStyle(COLOUR.cloud, 0.8).fillCircle(0, 0, SIZE / 2);
      g.lineStyle(5, COLOUR.ink, 1).strokeCircle(0, 0, SIZE / 2);
      g.lineStyle(3, COLOUR.waterBlue, 1).strokeCircle(0, 0, SIZE / 2 - 14);
    });
    bakeGraphics(scene, `${_d.key}-knob`, KNOB / 2 + 4, (g) => {
      g.fillStyle(COLOUR.waterBlue, 1).fillCircle(0, 0, KNOB / 2);
      g.lineStyle(4, COLOUR.ink, 1).strokeCircle(0, 0, KNOB / 2);
      g.fillStyle(0xffffff, 0.5).fillCircle(-8, -9, 8);
    });
    this._ring = scene.add.image(0, 0, `${_d.key}-ring`).setScale(BAKED_SCALE).setDepth(DEPTH);
    this._knob = scene.add
      .image(0, 0, `${_d.key}-knob`)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH + 1);
    _d.input.stickRegion = (x, y) =>
      this._shown && this._id < 0 && stickRegion(x, y, this._d.clear ?? 0);
    keepPlaced(scene, () => this._rest());
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this._down, this);
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, this._move, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP, this._up, this);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._up, this);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this._follow, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
    this._follow();
  }

  /** Where the faint resting stick waits (the painted hand points here). */
  get rest(): { readonly x: number; readonly y: number } {
    return { x: this._restX, y: this._restY };
  }

  destroy(): void {
    const scene = this._d.scene;
    scene.input.off(Phaser.Input.Events.POINTER_DOWN, this._down, this);
    scene.input.off(Phaser.Input.Events.POINTER_MOVE, this._move, this);
    scene.input.off(Phaser.Input.Events.POINTER_UP, this._up, this);
    scene.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this._up, this);
    scene.events.off(Phaser.Scenes.Events.UPDATE, this._follow, this);
    this._d.input.stickRegion = null;
    this._ring.destroy();
    this._knob.destroy();
  }

  private _down(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (this._id >= 0 || !this._shown || !p.wasTouch) return;
    if (over.length > 0 || !stickRegion(p.worldX, p.worldY, this._d.clear ?? 0)) return;
    this._id = p.id;
    this._ox = Math.max(
      view.left + EDGE + SIZE / 2,
      Math.min(view.right - EDGE - SIZE / 2, p.worldX),
    );
    this._oy = Math.max(
      view.top + EDGE + SIZE / 2,
      Math.min(view.bottom - EDGE - SIZE / 2, p.worldY),
    );
    this._ring.setPosition(this._ox, this._oy).setAlpha(1).setTint(COLOUR.sunnyGold);
    this._knob.setPosition(this._ox, this._oy).setAlpha(1);
  }

  private _move(p: Phaser.Input.Pointer): void {
    if (p.id !== this._id) return;
    const dx = p.worldX - this._ox;
    const dy = p.worldY - this._oy;
    const reach = SIZE / 2;
    const len = Math.hypot(dx, dy);
    const k = Math.min(1, len / reach);
    const a = Math.atan2(dy, dx);
    this._knob.setPosition(
      this._ox + Math.cos(a) * (reach - KNOB / 2) * k,
      this._oy + Math.sin(a) * (reach - KNOB / 2) * k,
    );
    this._d.onPush({ x: Math.cos(a) * k, y: Math.sin(a) * k });
  }

  private _up(p: Phaser.Input.Pointer): void {
    if (p.id !== this._id) return;
    this._id = -1;
    this._d.onPush(null);
    this._ring.clearTint();
    this._rest();
  }

  private _follow(): void {
    const wanted = this._d.wanted();
    if (wanted === this._shown) return;
    this._shown = wanted;
    this._ring.setVisible(wanted);
    this._knob.setVisible(wanted);
  }

  /** The faint resting stick that says where a thumb goes. */
  private _rest(): void {
    this._restX = view.left + EDGE + SIZE / 2 + (view.portrait ? 0 : 16);
    this._restY =
      (this._d.clear ?? 0) > 0
        ? view.bottom - (this._d.clear ?? 0) - SIZE / 2 - 16
        : fromBottom(720 - 104 - SIZE / 2);
    if (this._id >= 0) return;
    const alpha = this._d.rest === false ? 0 : HINT_ALPHA;
    this._ring.setPosition(this._restX, this._restY).setAlpha(alpha);
    this._knob.setPosition(this._restX, this._restY).setAlpha(alpha);
  }
}
