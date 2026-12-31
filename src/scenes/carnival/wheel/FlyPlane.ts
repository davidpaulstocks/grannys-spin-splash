/**
 * The aeroplane of the fly-over: Granny's painted fighter jet, seen from above with its nose up the
 * picture, on two flickering afterburner flames and a short vapour trail (both baked), with a soft shadow
 * on the ground that closes in as it comes down. If the jet's picture is not in by take-off, the old toy plane (the
 * painted bus with baked wings and a propeller) flies instead. One container for the plane, one for the shadow.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { WHEEL_PICTURES } from './wheel.data';
import { bakePointer, painted, pictureOr } from './wheelArt';
import { bakeContrail, bakeFlame, bakeProp, bakeTail, bakeWings } from './upliftArt';

/** The bus picture's length as a share of its square picture (the painted bus fills about 96% of it). */
const BUS_FILL = 491 / 512;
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
/** Above this altitude (0 to 1) the plane counts as in the air. */
const TAKEN_OFF = 0.2;

export class FlyPlane {
  readonly plane: Phaser.GameObjects.Container;
  readonly shadow: Phaser.GameObjects.Container;
  private readonly _flames: Phaser.GameObjects.Image[] = [];
  private readonly _trails: Phaser.GameObjects.Image[] = [];
  private _prop: Phaser.GameObjects.Image | null = null;
  private _clock = 0;
  private _burn = IDLE_BURN;
  private _flown = false;

  /** A plane `length` logical px long (the jet is a little longer than it, and as wide as it is long). */
  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _length: number,
  ) {
    this.plane = _scene.add.container(0, 0).setVisible(false);
    this.shadow = _scene.add.container(0, 0).setVisible(false).setAlpha(0);
    if (painted(_scene, 'jet')) this._buildJet(_scene);
    else this._buildToy(_scene);
  }

  /** On a slow connection the wheel is built before its pictures are in; the jet takes the toy's place if it arrives before take-off (never in the air). */
  private _swapIfArrived(altitude: number): void {
    if (this._flown || this._flames.length > 0) return;
    if (painted(this._scene, 'jet')) {
      this.plane.removeAll(true);
      this.shadow.removeAll(true);
      this._prop = null;
      this._buildJet(this._scene);
    }
    this._flown = altitude > TAKEN_OFF;
  }

  private _buildJet(scene: Phaser.Scene): void {
    const side = this._length * JET.side;
    const jet = (): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, WHEEL_PICTURES.jet.key).setDisplaySize(side, side);
    for (const s of [-1, 1]) {
      const x = s * JET.nozzleX * side;
      const y = JET.nozzleY * side;
      const at = (key: string, w: number, h: number): Phaser.GameObjects.Image =>
        scene.add.image(x, y, key).setOrigin(0.5, 0).setDisplaySize(w * side, h * side);
      this._trails.push(at(bakeContrail(scene), JET.trailW, JET.trailLen).setY(y + JET.flameLen * 0.5 * side));
      this._flames.push(at(bakeFlame(scene), JET.flameW, JET.flameLen));
    }
    this.plane.add([...this._trails, ...this._flames, jet()]);
    this.shadow.add(jet().setTintFill(SHADOW));
  }

  private _buildToy(scene: Phaser.Scene): void {
    const L = this._length;
    const parts = (shadow: boolean): Phaser.GameObjects.GameObject[] => {
      const wings = scene.add.image(0, -L * 0.04, bakeWings(scene)).setDisplaySize(L * 2.05, L * 0.44);
      const tail = scene.add.image(0, L * 0.43, bakeTail(scene)).setDisplaySize(L * 0.9, L * 0.24);
      const bus = scene.add.image(0, 0, pictureOr(scene, 'pointer', () => bakePointer(scene, L)));
      if (painted(scene, 'pointer')) bus.setDisplaySize(L / BUS_FILL, L / BUS_FILL);
      else bus.setScale(BAKED_SCALE);
      const out: Phaser.GameObjects.Image[] = [wings, tail, bus];
      if (shadow) for (const i of out) i.setTintFill(SHADOW);
      return out;
    };
    this.plane.add(parts(false));
    this.shadow.add(parts(true));
    this._prop = scene.add.image(0, -L * 0.5, bakeProp(scene)).setDisplaySize(L * 0.66, L * 0.66);
    this.plane.add(this._prop);
  }

  /** Puts the plane at screen (x, y), heading `heading` radians (0 is up), `size` 0 to 1, `alpha`, and its shadow `altitude` (0 on the ground to 1) away. */
  place(x: number, y: number, heading: number, bank: number, size: number, alpha: number, altitude: number, dtMs: number, fast: boolean): void {
    this._swapIfArrived(altitude);
    this._clock += dtMs;
    this._prop?.setRotation(this._clock * (fast ? 0.045 : 0.02)).setAlpha(fast ? 0.55 : 0.9);
    this._throttle(dtMs, fast);
    this.plane.setPosition(x, y).setRotation(heading + bank).setScale(size).setAlpha(alpha).setVisible(alpha > 0.01);
    const off = this._length * 0.34 * altitude * size;
    // The shadow falls down and to the right (the light is up and to the left), and shrinks a little with height.
    this.shadow
      .setPosition(x + off * 0.8, y + off)
      .setRotation(heading + bank)
      .setScale(size * (1 - 0.1 * altitude))
      .setAlpha(0.26 * alpha * (0.4 + 0.6 * altitude))
      .setVisible(alpha > 0.01);
  }

  /** The burners: long and flickering at speed, short off the throttle; the vapour trail comes with them. */
  private _throttle(dtMs: number, fast: boolean): void {
    if (this._flames.length === 0) return;
    this._burn += ((fast ? 1 : IDLE_BURN) - this._burn) * Math.min(1, dtMs / THROTTLE_MS);
    const side = this._length * JET.side;
    const open = (this._burn - IDLE_BURN) / (1 - IDLE_BURN);
    this._flames.forEach((f, i) => {
      const flicker = 0.88 + 0.08 * Math.sin(this._clock * 0.071 + i * 2.1) + 0.06 * Math.sin(this._clock * 0.117 + i * 4.3);
      f.setDisplaySize(JET.flameW * side * (0.94 + 0.1 * flicker), JET.flameLen * side * this._burn * flicker);
    });
    for (const t of this._trails) t.setAlpha(JET.trailAlpha * open);
  }

  destroy(): void {
    this.plane.destroy();
    this.shadow.destroy();
  }
}
