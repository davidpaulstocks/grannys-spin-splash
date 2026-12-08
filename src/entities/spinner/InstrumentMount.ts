/**
 * A painted instrument mounted in the hub of a spinning disc. The blades turn
 * behind it; the instrument itself never rotates (a spinning violin is an
 * unreadable blur). It bounces on its notes, slumps to one side while its
 * musician is quiet (the spinner has stopped) and straightens, with a bounce,
 * when it starts playing.
 */

import Phaser from 'phaser';

import { SPRITE_KEYS } from '../../assets/keys';
import type { InstrumentIconId } from '../../audio/orchestra/icons';
import { COLOUR } from '../../utils/colour';
import { BOUNCE_OVERSHOOT, EASE } from '../../utils/tween';
import { mountBounce, mountSizes, mountTilt, mountTint } from './mountGeometry';
import { INSTRUMENT_MOUNT } from './spinner.data';
import { addBaked, bakeGraphics } from '../../utils/bake';

export class InstrumentMount extends Phaser.GameObjects.Container {
  private readonly _image: Phaser.GameObjects.Image;
  private readonly _radius: number;
  private readonly _baseScale: number;
  private readonly _side: 1 | -1;
  private readonly _disc: Phaser.GameObjects.Image;
  private _asleep = true;
  private _dry = 0;
  /** A one-off swell of the picture (a musician joining the band): the Show tweens this from 1.45 back to 1. */
  popScale = 1;
  /** A quick squash (the Show's strike): the picture is this much wider and this much shorter. 0 is none. */
  squash = 0;

  /** True if the art for `icon` has been loaded, so a mount can be drawn for it. */
  static canMount(scene: Phaser.Scene, icon: InstrumentIconId | undefined): boolean {
    return icon !== undefined && scene.textures.exists(SPRITE_KEYS.instrumentIcon(icon));
  }

  /**
   * @param pictureKey the texture to mount: an instrument's (`SPRITE_KEYS.instrumentIcon(icon)`) or any other picture
   * @param radius the spinner's radius in px
   * @param side which way the instrument slumps when asleep
   */
  constructor(scene: Phaser.Scene, pictureKey: string, radius: number, side: 1 | -1) {
    super(scene, 0, 0);
    this._radius = radius;
    this._side = side;
    const sizes = mountSizes(radius);

    // The disc behind the instrument never changes: drawn once per size and shown as a picture.
    const discKey = `baked-instrument-disc|${sizes.disc.toFixed(1)}`;
    bakeGraphics(scene, discKey, sizes.disc + INSTRUMENT_MOUNT.discRingPx + 2, (g) => {
      g.fillStyle(COLOUR.cloud, INSTRUMENT_MOUNT.discAlpha);
      g.fillCircle(0, 0, sizes.disc);
      g.lineStyle(INSTRUMENT_MOUNT.discRingPx, COLOUR.ink, 1);
      g.strokeCircle(0, 0, sizes.disc);
    });
    const disc = addBaked(scene, discKey);
    this._disc = disc;

    this._image = scene.add.image(0, 0, pictureKey);
    this._baseScale = sizes.picture / Math.max(this._image.width, this._image.height);
    this._image.setScale(this._baseScale);
    this.add([disc, this._image]);
    this._applyPose(true);
  }

  /**
   * Call once per frame with the spinner's pulse (0-1) and whether its
   * musician is quiet (the `asleep` flag). Changes of that state animate on their own.
   */
  sync(pulse: number, asleep: boolean): void {
    if (asleep !== this._asleep) {
      this._asleep = asleep;
      this.scene.tweens.killTweensOf(this._image);
      if (asleep) {
        this._applyPose(true);
      } else {
        this._image.setTint(mountTint(false, this._dry));
        this.scene.tweens.add({
          targets: this._image,
          angle: mountTilt(false, this._side),
          duration: INSTRUMENT_MOUNT.wakeMs,
          ease: EASE.bouncy,
          easeParams: [BOUNCE_OVERSHOOT],
        });
      }
    }
    const bounce = mountBounce(pulse, this._radius);
    const scale = this._baseScale * bounce.scale * this.popScale;
    this._image.setScale(scale * (1 + this.squash), scale * (1 - this.squash));
    this._image.y = -bounce.lift;
  }

  /** Fades the picture and its disc toward the sketch's grey: 0 is full colour, 1 fully dry. */
  setDryness(dry: number): void {
    this._dry = dry;
    this._image.setTint(mountTint(this._asleep, dry));
    this._disc.setTint(mountTint(false, dry));
  }

  private _applyPose(asleep: boolean): void {
    this._image.setAngle(mountTilt(asleep, this._side));
    this._image.setTint(mountTint(asleep, this._dry));
  }
}
