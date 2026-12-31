/**
 * The knob the wheel is pulled by: the game's own sling, on the wheel. A finger drags it down from
 * anywhere on the screen, a mouse, Space or Enter holds it; letting go spins. A ring of dots round it runs
 * out over the ready window and fills with gold as it is drawn. It only draws and listens: what a press
 * does is `SpinRun`'s.
 */

import type Phaser from 'phaser';

import { SPRITE_KEYS } from '../../../../assets/keys';
import { HAND_DISPLAY_HEIGHT, HAND_TIP } from '../../../../ui/hand.data';
import { BAKED_SCALE, bakeGraphicsRect } from '../../../../utils/bake';
import type { Screen, WheelLayout } from '../upliftRules';
import { WHEEL_LOOK } from '../wheel.data';
import { bakeDot, bakeHub, pictureOr } from '../wheelArt';
import { inviteK } from './pullRules';
import { PULL } from './spin.data';

export interface PullHooks {
  /** `px`: how far right of the knob the finger is (0 for a key). */
  press(px?: number): void;
  drag(px: number): void;
  release(): void;
}

/** What it shows this frame. */
export interface PullLook {
  /** 0 to 1: it rises with the wheel and drops away once the wheel is let go. */
  readonly shown: number;
  readonly drawn: number;
  readonly pulling: boolean;
  readonly readyLeft: number;
  /** The hand shows the pull, how far through its own stroke (null: no hand); the knob goes down with it. */
  readonly hand: number | null;
}

const BAND_LEN = 100;
const BAND_W = 16;
/** The hand comes in from the lower right, so all of it is on the screen, with its fingertip on the knob; past the knob's own way it goes this much further. */
const HAND = { turn: -0.95, scale: 1.35, dx: 14, dy: 12, extraPx: 26 } as const;

function bakeBand(scene: Phaser.Scene): string {
  const k = 'spin-band';
  bakeGraphicsRect(scene, k, BAND_LEN / 2, BAND_W / 2 + 2, (g) => {
    g.fillStyle(WHEEL_LOOK.inkColour, 1);
    g.fillRect(-BAND_LEN / 2, -BAND_W / 2, BAND_LEN, BAND_W);
    g.fillStyle(WHEEL_LOOK.rimColour, 1);
    g.fillRect(-BAND_LEN / 2, -BAND_W / 2 + 3, BAND_LEN, BAND_W - 6);
  });
  return k;
}

export class SpinPull {
  readonly root: Phaser.GameObjects.Container;
  private readonly _knob: Phaser.GameObjects.Image;
  private readonly _bands: Phaser.GameObjects.Image[];
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _gold: Phaser.GameObjects.Image[] = [];
  private readonly _hand: Phaser.GameObjects.Image | null;
  private readonly _x: number;
  private readonly _y: number;
  private readonly _knobScale: number;
  private readonly _travel: number;
  private readonly _forkY: number;
  private readonly _forkX: number;
  private readonly _cornerX: number;
  private readonly _cornerY: number;
  private _id: number | 'key' | null = null;
  private _downY = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    s: Screen,
    private readonly _hooks: PullHooks,
  ) {
    const tall = s.bottom - s.top > s.right - s.left;
    this._x = (s.left + s.right) / 2;
    this._y = s.bottom - (tall ? 140 : 82);
    this._travel = tall ? PULL.travelPx : PULL.travelPx * 0.45;
    this._forkY = this._y - (tall ? 50 : 14);
    this._cornerX = s.right - 130;
    this._cornerY = s.top + 64;
    this._forkX = tall ? 190 : 220;
    this.root = _scene.add.container(0, 0);
    const band = bakeBand(_scene);
    this._bands = [-1, 1].map(() => _scene.add.image(0, 0, band).setOrigin(0, 0.5));
    this.root.add(this._bands);
    const fuse = bakeDot(_scene, 8, WHEEL_LOOK.rimColour);
    const gold = bakeDot(_scene, 8, WHEEL_LOOK.goldColour);
    for (let i = 0; i < PULL.dots; i++) {
      this._dots.push(_scene.add.image(0, 0, fuse).setScale(BAKED_SCALE));
      this._gold.push(_scene.add.image(0, 0, gold).setScale(BAKED_SCALE));
    }
    this._knob = _scene.add
      .image(
        this._x,
        this._y,
        pictureOr(_scene, 'hub', () => bakeHub(_scene, PULL.knobPx / 2)),
      )
      .setDisplaySize(PULL.knobPx, PULL.knobPx);
    this._knobScale = this._knob.scaleX;
    this.root.add([...this._dots, ...this._gold, this._knob]);
    this._hand = _scene.textures.exists(SPRITE_KEYS.hintHand)
      ? _scene.add.image(this._x, this._y, SPRITE_KEYS.hintHand).setOrigin(HAND_TIP.x, HAND_TIP.y)
      : null;
    if (this._hand)
      this.root.add(
        this._hand
          .setScale((HAND_DISPLAY_HEIGHT * HAND.scale) / this._hand.height)
          .setRotation(HAND.turn)
          .setVisible(false),
      );
    const i = _scene.input;
    i.on('pointerdown', this._down);
    i.on('pointermove', this._move);
    i.on('pointerup', this._up);
    i.on('pointerupoutside', this._up);
    i.keyboard?.on('keydown', this._key);
    i.keyboard?.on('keyup', this._keyUp);
  }

  /** The middle of the knob at rest. */
  get knob(): { readonly x: number; readonly y: number } {
    return { x: this._x, y: this._y };
  }

  /** Where the streak's stars go: on the wheel's hub where that shows, else in the top corner, clear of every card. */
  starsAt(l: WheelLayout): { x: number; y: number } {
    const hub = l.cy - l.hubR * 0.35;
    return l.portrait && hub < this._y - 90
      ? { x: l.cx, y: hub }
      : { x: this._cornerX, y: this._cornerY };
  }

  private readonly _down = (p: Phaser.Input.Pointer): void => {
    if (this._id !== null) return;
    this._id = p.id;
    this._downY = p.worldY;
    this._hooks.press(p.worldX - this._x);
  };

  private readonly _move = (p: Phaser.Input.Pointer): void => {
    if (this._id === p.id && p.isDown) this._hooks.drag(p.worldY - this._downY);
  };

  private readonly _up = (p: Phaser.Input.Pointer): void => {
    if (this._id !== p.id) return;
    this._id = null;
    this._hooks.release();
  };

  private readonly _key = (e: KeyboardEvent): void => {
    if (this._id !== null || e.repeat || !(e.code === 'Space' || e.code === 'Enter')) return;
    this._id = 'key';
    this._hooks.press();
  };

  private readonly _keyUp = (e: KeyboardEvent): void => {
    if (this._id !== 'key' || !(e.code === 'Space' || e.code === 'Enter')) return;
    this._id = null;
    this._hooks.release();
  };

  update(v: PullLook): void {
    this.root
      .setVisible(v.shown > 0)
      .setAlpha(Math.min(1, v.shown * 1.5))
      .setY((1 - v.shown) * 260);
    if (v.shown <= 0) return;
    const h = v.pulling ? null : v.hand;
    const drawn = Math.max(v.drawn, inviteK(h));
    const y = this._y + drawn * this._travel;
    const swell = v.pulling ? 0.94 : 1 + 0.1 * Math.sin((h ?? 0) * Math.PI * 2);
    this._knob.setPosition(this._x, y).setScale(this._knobScale * swell);
    this._bands.forEach((b, i) => {
      const x0 = this._x + (i === 0 ? -1 : 1) * this._forkX;
      const len = Math.hypot(this._x - x0, y - this._forkY);
      b.setPosition(x0, this._forkY)
        .setRotation(Math.atan2(y - this._forkY, this._x - x0))
        .setScale((len / BAND_LEN) * BAKED_SCALE, BAKED_SCALE * (1 - 0.3 * drawn));
    });
    const r = PULL.knobPx * 0.66;
    for (let i = 0; i < PULL.dots; i++) {
      const a = -Math.PI / 2 + (i / PULL.dots) * Math.PI * 2;
      const x = this._x + Math.cos(a) * r;
      const at = y + Math.sin(a) * r;
      const lit = v.pulling && i < v.drawn * PULL.dots;
      this._gold[i]?.setPosition(x, at).setVisible(lit);
      this._dots[i]
        ?.setPosition(x, at)
        .setVisible(!lit && !v.pulling && i < v.readyLeft * PULL.dots);
    }
    this._hand?.setVisible(h !== null);
    if (h !== null) {
      // Down with the knob's own stroke, then off as it springs back.
      const { drawn: whole, offFrom } = PULL.invite;
      const down = h < offFrom ? inviteK(h) / whole : 1;
      const at = Math.max(y, this._y + down * whole * this._travel);
      this._hand
        ?.setPosition(this._x + HAND.dx, at + HAND.dy + down * HAND.extraPx)
        .setAlpha(h < 0.8 ? Math.min(1, h * 8) : Math.max(0, (1 - h) * 5));
    }
  }

  /** Stops listening (the wheel has landed). */
  quiet(): void {
    const i = this._scene.input;
    i.off('pointerdown', this._down);
    i.off('pointermove', this._move);
    i.off('pointerup', this._up);
    i.off('pointerupoutside', this._up);
    i.keyboard?.off('keydown', this._key);
    i.keyboard?.off('keyup', this._keyUp);
  }

  destroy(): void {
    this.quiet();
    this.root.destroy();
  }
}
