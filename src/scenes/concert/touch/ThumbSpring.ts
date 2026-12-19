/**
 * The rubber-band stick under the gun (owner, 2026-12-19: "elastic controls that snap back to the
 * center when you let go"): a ring with a knob that follows the thumb's offset from where it went
 * down, a thin band from the ring's centre to the knob that stretches, and on lift the knob springs
 * back to the centre with one overshoot while the band snaps. Baked pictures only; each frame sets
 * position, scale, rotation and alpha.
 */

import type Phaser from 'phaser';

import { addBaked, BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { ConcertKit } from '../concertKit.types';
import { knobOffset, springBack } from './springRules';
import { BAND_SNAP_MS, SPRING_BACK, STICK_ALPHA, STICK_DEPTH, STICK_LOOK } from './thumb.data';
import type { Pt } from './touchRules';

const RING_KEY = 'thumb-spring-ring';
const KNOB_KEY = 'thumb-spring-knob';
const BAND_KEY = 'thumb-spring-band';
/** The band texture's length (it is drawn from the centre outward and stretched to the knob). */
const BAND_LENGTH = 100;

export class ThumbSpring {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _knob: Phaser.GameObjects.Image;
  private readonly _band: Phaser.GameObjects.Image;
  private _was = false;
  /** The knob's place (from the centre) and the time at the moment the thumb lifted. */
  private _lift: { at: number; knob: Pt } | null = null;
  private _knobAt: Pt = { x: 0, y: 0 };

  constructor(kit: ConcertKit) {
    const scene = kit.scene;
    const { ring, knob, band } = STICK_LOOK;
    bakeGraphics(scene, RING_KEY, ring + 6, (g) => {
      g.lineStyle(5, COLOUR.cloud, 1).strokeCircle(0, 0, ring);
      g.lineStyle(2, COLOUR.ink, 0.8).strokeCircle(0, 0, ring + 3.5);
    });
    bakeGraphics(scene, KNOB_KEY, knob + 4, (g) => {
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, knob);
      g.lineStyle(3, COLOUR.ink, 1).strokeCircle(0, 0, knob);
      g.fillStyle(COLOUR.cloud, 0.7).fillCircle(-knob * 0.3, -knob * 0.3, knob * 0.28);
    });
    bakeGraphicsRect(scene, BAND_KEY, BAND_LENGTH, band, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(0, -band / 2, BAND_LENGTH, band, band / 2);
      g.fillStyle(COLOUR.heatOrange, 1).fillRoundedRect(
        1,
        -band / 2 + 1.5,
        BAND_LENGTH - 2,
        band - 3,
        (band - 3) / 2,
      );
    });
    this._ring = addBaked(scene, RING_KEY).setDepth(STICK_DEPTH - 1);
    this._band = addBaked(scene, BAND_KEY).setDepth(STICK_DEPTH);
    this._knob = addBaked(scene, KNOB_KEY).setDepth(STICK_DEPTH + 1);
    this._hide();
  }

  private _hide(): void {
    this._ring.setVisible(false);
    this._band.setVisible(false);
    this._knob.setVisible(false);
  }

  /** Where the knob is, from the ring's centre (for the tests of the eye). */
  get knobAt(): Pt {
    return this._knobAt;
  }

  /**
   * One frame. `centre` is the gun's grip; `offset` how far the thumb is from where it went down
   * (read only while `held`); `time` the scene clock in ms.
   */
  update(time: number, on: boolean, held: boolean, centre: Pt, offset: Pt): void {
    if (!on) {
      this._hide();
      this._was = held;
      return;
    }
    if (held) {
      this._lift = null;
      this._knobAt = knobOffset(offset);
    } else if (this._was) {
      this._lift = { at: time, knob: this._knobAt };
    }
    this._was = held;
    let strain = 1;
    if (!held) {
      const since = this._lift ? time - this._lift.at : Infinity;
      const k = this._lift ? springBack(since) : 0;
      this._knobAt = this._lift
        ? { x: this._lift.knob.x * k, y: this._lift.knob.y * k }
        : { x: 0, y: 0 };
      strain = Math.max(0, 1 - since / BAND_SNAP_MS);
      if (since >= SPRING_BACK.ms) this._lift = null;
    }
    const knob = this._knobAt;
    const len = Math.hypot(knob.x, knob.y);
    this._ring
      .setPosition(centre.x, centre.y)
      .setAlpha(held ? STICK_ALPHA.held : STICK_ALPHA.rest)
      .setVisible(true);
    this._knob
      .setPosition(centre.x + knob.x, centre.y + knob.y)
      .setAlpha(held || this._lift ? STICK_ALPHA.held : STICK_ALPHA.rest)
      .setVisible(true);
    // The band stretches from the centre to the knob, thinner the longer it is, and snaps away on lift.
    const bandOn = strain > 0 && len > 1;
    this._band
      .setVisible(bandOn)
      .setPosition(centre.x, centre.y)
      .setRotation(Math.atan2(knob.y, knob.x))
      .setScale(
        (BAKED_SCALE * len) / BAND_LENGTH,
        BAKED_SCALE * (1.25 - 0.5 * Math.min(1, len / STICK_LOOK.travel)) * strain,
      )
      .setAlpha(STICK_ALPHA.held * strain);
  }

  destroy(): void {
    this._ring.destroy();
    this._knob.destroy();
    this._band.destroy();
  }
}
