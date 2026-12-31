/**
 * The toy aeroplane of the fly-over: Granny's painted bus (seen from above, as the wheel's pointer is)
 * with cream wings, a tail and a spinning propeller, and a soft shadow on the ground that closes in as it
 * comes down. Built from baked pieces and the painted bus; one container for the plane, one for the shadow.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { bakePointer, painted, pictureOr } from './wheelArt';
import { bakeProp, bakeTail, bakeWings } from './upliftArt';

/** The bus picture's length as a share of its square picture (the painted bus fills about 96% of it). */
const BUS_FILL = 491 / 512;

export class FlyPlane {
  readonly plane: Phaser.GameObjects.Container;
  readonly shadow: Phaser.GameObjects.Container;
  private readonly _prop: Phaser.GameObjects.Image;
  private _spin = 0;

  /** A plane whose bus is `length` logical px long. */
  constructor(
    scene: Phaser.Scene,
    private readonly _length: number,
  ) {
    const L = _length;
    const parts = (shadow: boolean): Phaser.GameObjects.GameObject[] => {
      const wings = scene.add.image(0, -L * 0.04, bakeWings(scene)).setScale(BAKED_SCALE).setDisplaySize(L * 2.05, L * 0.44);
      const tail = scene.add.image(0, L * 0.43, bakeTail(scene)).setScale(BAKED_SCALE).setDisplaySize(L * 0.9, L * 0.24);
      const bus = scene.add.image(0, 0, pictureOr(scene, 'pointer', () => bakePointer(scene, L)));
      if (painted(scene, 'pointer')) bus.setDisplaySize(L / BUS_FILL, L / BUS_FILL);
      else bus.setScale(BAKED_SCALE);
      const out: Phaser.GameObjects.Image[] = [wings, tail, bus];
      if (shadow) for (const i of out) i.setTintFill(0x10122a);
      return out;
    };
    this.plane = scene.add.container(0, 0).setVisible(false);
    this.shadow = scene.add.container(0, 0).setVisible(false).setAlpha(0);
    this.plane.add(parts(false));
    this.shadow.add(parts(true));
    this._prop = scene.add.image(0, -L * 0.5, bakeProp(scene)).setScale(BAKED_SCALE).setDisplaySize(L * 0.66, L * 0.66);
    this.plane.add(this._prop);
  }

  /** Puts the plane at screen (x, y), heading `heading` radians (0 is up), `size` 0 to 1, `alpha`, and its shadow `altitude` (0 on the ground to 1) away. */
  place(x: number, y: number, heading: number, bank: number, size: number, alpha: number, altitude: number, dtMs: number, fast: boolean): void {
    this._spin += dtMs * (fast ? 0.045 : 0.02);
    this._prop.setRotation(this._spin).setAlpha(fast ? 0.55 : 0.9);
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

  destroy(): void {
    this.plane.destroy();
    this.shadow.destroy();
  }
}
