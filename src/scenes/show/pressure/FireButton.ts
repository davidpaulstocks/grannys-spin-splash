/**
 * The big FIRE button (report D1): a baked 112 px Heat Orange round button at the right-hand
 * edge, a ring of pressure pips around it, and "MAX!" when the surge starts. A press is a blast
 * at the aim and adds pressure; holding it keeps the pressure up. It is never green and stays
 * clear of the notch and the browser's bars. Everything on it is baked: no Graphics on screen.
 */

import Phaser from 'phaser';

import { MIN_TAP } from '../../../ui/menu/menuFrame';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { fromBottom, keepPlaced, view } from '../../../utils/view';
import type { InputManager } from '../../../systems/InputManager';
import type { Pressure } from './Pressure';

const SIZE = 160;
const DEPTH = 390;
const PIPS = 12;
const PIP_RING = SIZE / 2 + 16;
/** The painted button (public/sprites/ui/buttons/fire.webp), queued by the show; the baked one is the fallback. */
export const FIRE_ART = { key: 'ui_fire', path: 'sprites/ui/buttons/fire.webp' } as const;
const KEY = { button: 'fire-button', pressed: 'fire-button-down', pip: 'fire-pip' } as const;
/** Sideways: how far the button sits above the bottom edge and in from the right edge; upright it clears the bars. */
const EDGE = 16;
const LIFT_SIDEWAYS = 104;
const LIFT_UPRIGHT = 116;

export interface FireButtonDeps {
  readonly scene: Phaser.Scene;
  readonly input: InputManager;
  readonly pressure: Pressure;
  /** A press on the button: the scene blasts at the aim. */
  readonly onPress: () => void;
}

function bake(scene: Phaser.Scene): void {
  const half = SIZE / 2 + 6;
  const draw = (down: boolean) => (g: Phaser.GameObjects.Graphics) => {
    g.fillStyle(COLOUR.ink, 0.35).fillCircle(0, 6, half - 6);
    g.fillStyle(down ? 0xd9701f : COLOUR.heatOrange, 1).fillCircle(0, down ? 3 : 0, half - 6);
    g.lineStyle(5, COLOUR.ink, 1).strokeCircle(0, down ? 3 : 0, half - 6);
    g.fillStyle(0xffffff, 0.3).fillEllipse(-10, -22, 46, 22);
    // A drop of water: the button says "squirt" with no words.
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 10, 17).fillTriangle(-15, 5, 15, 5, 0, -26);
    g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 10, 17);
  };
  bakeGraphics(scene, KEY.button, half, draw(false));
  bakeGraphics(scene, KEY.pressed, half, draw(true));
  bakeGraphics(scene, KEY.pip, 8, (g) => {
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, 6);
    g.lineStyle(2, COLOUR.ink, 1).strokeCircle(0, 0, 6);
  });
}

export class FireButton {
  private readonly _image: Phaser.GameObjects.Image;
  private readonly _zone: Phaser.GameObjects.Zone;
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _max: Phaser.GameObjects.Text;
  private readonly _painted: boolean;
  private _held = false;
  private _pointerId: number | null = null;
  private _pressed = false;
  private _surging = false;
  private _x = 0;
  private _y = 0;

  constructor(private readonly _d: FireButtonDeps) {
    const scene = _d.scene;
    bake(scene);
    this._painted = scene.textures.exists(FIRE_ART.key);
    this._image = scene.add.image(0, 0, this._painted ? FIRE_ART.key : KEY.button).setDepth(DEPTH);
    this._fit();
    for (let i = 0; i < PIPS; i++) {
      this._pips.push(scene.add.image(0, 0, KEY.pip).setScale(BAKED_SCALE).setDepth(DEPTH));
    }
    this._max = scene.add
      .text(0, 0, 'MAX!', textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(DEPTH + 1)
      .setVisible(false);
    const side = Math.max(SIZE, MIN_TAP);
    this._zone = scene.add
      .zone(0, 0, side, side)
      .setDepth(DEPTH)
      .setInteractive({ useHandCursor: true });
    this._zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      // The button's own press is the blast; the scene-wide listener must not fire a second one.
      _d.input.claimPointer(pointer.id);
      this._pressed = true;
      this._pointerId = pointer.id;
      this._set(true);
      _d.pressure.press();
      _d.onPress();
    });
    // The trigger stays held until this finger lifts, wherever it has slid to (owner, 2026-12-14:
    // "my thumb slips off the fire button and it stops squirting").
    const release = (pointer: Phaser.Input.Pointer): void => {
      if (this._pointerId !== pointer.id) return;
      this._pointerId = null;
      _d.input.releasePointer(pointer.id);
      this._set(false);
    };
    scene.input.on('pointerup', release);
    scene.input.on('pointerupoutside', release);
    keepPlaced(scene, () => this._place());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  /** Lets go of the trigger whatever the finger did (a cancelled touch, the page hidden): never stuck held. */
  release(): void {
    if (this._pointerId !== null) this._d.input.releasePointer(this._pointerId);
    this._pointerId = null;
    if (this._held) this._set(false);
  }

  /** Where the button is. */
  get centre(): { readonly x: number; readonly y: number } {
    return { x: this._x, y: this._y };
  }

  /** True once the button has been pressed this show. */
  get everPressed(): boolean {
    return this._pressed;
  }

  /** True while a finger is on the button. */
  get held(): boolean {
    return this._held;
  }

  /** Lights the pips for the pressure and flashes MAX! when a surge begins. Call each frame. */
  update(): void {
    const lit = Math.round(this._d.pressure.level * PIPS);
    const surging = this._d.pressure.surging;
    for (let i = 0; i < PIPS; i++) {
      const pip = this._pips[i];
      if (!pip) continue;
      // The ring of pips is not shown (owner, 2026-12-14); the pressure still works.
      pip.setVisible(false);
      pip.setTint(surging ? COLOUR.sunnyGold : i < lit ? COLOUR.heatOrange : COLOUR.cloud);
      pip.setAlpha(i < lit || surging ? 1 : 0.45);
    }
    if (surging && !this._surging) {
      // No "MAX!" pop-up (owner, 2026-12-14: too confusing); the surge is felt in the water.
      this._max.setVisible(false).setScale(1.6);
      this._d.scene.tweens.add({ targets: this._max, scale: 1, duration: 220, ease: 'Back.Out' });
    }
    if (!surging && this._surging) this._max.setVisible(false);
    this._surging = surging;
  }

  /** Shows or hides the button (it stays out of the way of a mouse); a hidden one takes no touch. */
  setShown(shown: boolean): void {
    this._image.setVisible(shown);
    if (this._zone.input) this._zone.input.enabled = shown;
  }

  destroy(): void {
    this._image.destroy();
    this._zone.destroy();
    this._max.destroy();
    for (const p of this._pips) p.destroy();
  }

  private _set(down: boolean): void {
    this._held = down;
    if (this._painted) this._image.setTint(down ? 0xbbbbbb : 0xffffff);
    else this._image.setTexture(down ? KEY.pressed : KEY.button);
    this._fit(down ? 0.92 : 1);
  }

  /** Sizes the picture: the painted one is shown at the button's side, the baked one at its own. */
  private _fit(scale = 1): void {
    if (this._painted) this._image.setDisplaySize(SIZE * 1.1 * scale, SIZE * 1.1 * scale);
    else this._image.setScale(BAKED_SCALE * scale);
  }

  private _place(): void {
    this._x = view.right - EDGE - SIZE / 2 - 16;
    this._y = fromBottom(720 - LIFT_SIDEWAYS - SIZE / 2);
    if (view.portrait) this._y = fromBottom(720 - LIFT_UPRIGHT - SIZE / 2);
    this._image.setPosition(this._x, this._y);
    this._zone.setPosition(this._x, this._y);
    this._max.setPosition(this._x, this._y - PIP_RING - 26);
    this._pips.forEach((pip, i) => {
      // An arc over the top of the button, left to right.
      const a = Math.PI + (Math.PI * (i + 0.5)) / PIPS;
      pip.setPosition(this._x + Math.cos(a) * PIP_RING, this._y + Math.sin(a) * PIP_RING);
    });
  }
}
