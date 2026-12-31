/**
 * The aeroplane of the fly-over: Granny's painted fighter jet, seen from above with its nose up the
 * picture, on two flickering afterburner flames and a short vapour trail (both baked), with a soft shadow
 * on the ground that closes in as it comes down. Until the jet's picture is in nothing is
 * drawn: it has no stand-in. One container for the plane, one for the shadow.
 */

import type Phaser from 'phaser';

import { WHEEL_PICTURES } from './wheel.data';
import { painted } from './wheelArt';
import { fetchJet } from './jetArt';
import { bakeContrail, bakeFlame } from './upliftArt';

const SHADOW = 0x10122a;

/** The jet's looks: its square picture's side in plane lengths; the nozzles' place in the picture (shares of its side from the middle); the flame's and trail's size (shares of its side). */
const JET = {
  side: 1.5,
  nozzleX: 0.065,
  nozzleY: 0.43,
  flameW: 0.115,
  flameLen: 0.34,
  trailW: 0.1,
  trailLen: 0.8,
  trailAlpha: 1,
} as const;
/** How long the burners take to open or close, ms, and how far they are open off the throttle. */
const THROTTLE_MS = 160;
const IDLE_BURN = 0.45;
/** A jet whose picture comes in late fades in over this, ms. */
const JOIN_MS = 160;

export class FlyPlane {
  readonly plane: Phaser.GameObjects.Container;
  readonly shadow: Phaser.GameObjects.Container;
  private readonly _flames: Phaser.GameObjects.Image[] = [];
  private readonly _trails: Phaser.GameObjects.Image[] = [];
  private _clock = 0;
  private _burn = IDLE_BURN;
  /** How far a late jet has faded in, 0 to 1. */
  private _shown = 1;

  /** A plane `length` logical px long (the jet is a little longer than it, and as wide as it is long). */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _length: number,
  ) {
    this.plane = _scene.add.container(0, 0).setVisible(false);
    this.shadow = _scene.add.container(0, 0).setVisible(false).setAlpha(0);
    if (painted(_scene, 'jet')) this._buildJet(_scene);
    else fetchJet(_scene);
  }

  /** On a slow connection the wheel is built before its pictures are in: the jet joins the flight, fading in, when it arrives. */
  private _joinIfArrived(): void {
    if (this._flames.length > 0 || !painted(this._scene, 'jet')) return;
    this._buildJet(this._scene);
    this._shown = 0;
  }

  private _buildJet(scene: Phaser.Scene): void {
    const side = this._length * JET.side;
    const jet = (): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, WHEEL_PICTURES.jet.key).setDisplaySize(side, side);
    for (const s of [-1, 1]) {
      const x = s * JET.nozzleX * side;
      const y = JET.nozzleY * side;
      const at = (key: string, w: number, h: number): Phaser.GameObjects.Image =>
        scene.add
          .image(x, y, key)
          .setOrigin(0.5, 0)
          .setDisplaySize(w * side, h * side);
      this._trails.push(
        at(bakeContrail(scene), JET.trailW, JET.trailLen).setY(y + JET.flameLen * 0.5 * side),
      );
      this._flames.push(at(bakeFlame(scene), JET.flameW, JET.flameLen));
    }
    this.plane.add([...this._trails, ...this._flames, jet()]);
    this.shadow.add(jet().setTintFill(SHADOW));
  }

  /** Puts the plane at screen (x, y), heading `heading` radians (0 is up), `size` 0 to 1, `alpha`, and its shadow `altitude` (0 on the ground to 1) away. */
  place(
    x: number,
    y: number,
    heading: number,
    bank: number,
    size: number,
    alpha: number,
    altitude: number,
    dtMs: number,
    fast: boolean,
  ): void {
    this._joinIfArrived();
    this._shown = Math.min(1, this._shown + dtMs / JOIN_MS);
    const seen = this._flames.length > 0 ? alpha * this._shown : 0;
    this._clock += dtMs;
    this._throttle(dtMs, fast);
    this.plane
      .setPosition(x, y)
      .setRotation(heading + bank)
      .setScale(size)
      .setAlpha(seen)
      .setVisible(seen > 0.01);
    const off = this._length * 0.34 * altitude * size;
    // The shadow falls down and to the right (the light is up and to the left), and shrinks a little with height.
    this.shadow
      .setPosition(x + off * 0.8, y + off)
      .setRotation(heading + bank)
      .setScale(size * (1 - 0.1 * altitude))
      .setAlpha(0.26 * seen * (0.4 + 0.6 * altitude))
      .setVisible(seen > 0.01);
  }

  /** The burners: long and flickering at speed, short off the throttle; the vapour trail comes with them. */
  private _throttle(dtMs: number, fast: boolean): void {
    if (this._flames.length === 0) return;
    this._burn += ((fast ? 1 : IDLE_BURN) - this._burn) * Math.min(1, dtMs / THROTTLE_MS);
    const side = this._length * JET.side;
    const open = (this._burn - IDLE_BURN) / (1 - IDLE_BURN);
    this._flames.forEach((f, i) => {
      const flicker =
        0.88 +
        0.08 * Math.sin(this._clock * 0.071 + i * 2.1) +
        0.06 * Math.sin(this._clock * 0.117 + i * 4.3);
      f.setDisplaySize(
        JET.flameW * side * (0.94 + 0.1 * flicker),
        JET.flameLen * side * this._burn * flicker,
      );
    });
    for (const t of this._trails) t.setAlpha(JET.trailAlpha * open);
  }

  destroy(): void {
    this.plane.destroy();
    this.shadow.destroy();
  }
}
