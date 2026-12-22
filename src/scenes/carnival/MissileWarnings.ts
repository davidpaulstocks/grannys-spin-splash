/** A warning sign on the ground for every missile coming down: where it will land, louder as it nears. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { BOMB_ART } from './bossBombArt';
import { MISSILE_CAP } from './boss.data';
import { ART } from './carnivalArt';
import { landingPoint, secondsToLand, warnStrength, type Flying } from './missileRules';

interface Marker {
  readonly sign: Phaser.GameObjects.Image;
  readonly ring: Phaser.GameObjects.Image;
}

const DEPTH = 21;
const SIGN_LIFT_PX = 34;
const RING_SCALE = 0.7;
const PULSE_HZ = 9;

export class MissileWarnings {
  private readonly _m: Marker[];

  constructor(scene: Phaser.Scene) {
    this._m = Array.from({ length: MISSILE_CAP }, () => ({
      sign: scene.add
        .image(0, 0, BOMB_ART.warn)
        .setDepth(DEPTH + 1)
        .setScale(BAKED_SCALE)
        .setVisible(false),
      ring: scene.add
        .image(0, 0, ART.ring)
        .setDepth(DEPTH)
        .setTint(COLOUR.danger)
        .setScale(BAKED_SCALE * RING_SCALE)
        .setVisible(false),
    }));
  }

  /** Shows a marker for each of `flying` (the rest are put away); `age` is the fight's clock, s. */
  update(flying: readonly (Flying | null)[], landY: number, age: number): void {
    this._m.forEach((mk, i) => {
      const f = flying[i];
      const at = f ? landingPoint(f, landY) : null;
      const k = f && at ? warnStrength(secondsToLand(f, landY)) : 0;
      if (!f || !at || k <= 0) {
        mk.sign.setVisible(false);
        mk.ring.setVisible(false);
        return;
      }
      const pulse = 1 + 0.18 * Math.sin(age * PULSE_HZ + i);
      mk.sign
        .setVisible(true)
        .setPosition(at.x, at.y - SIGN_LIFT_PX)
        .setAlpha(k)
        .setScale(BAKED_SCALE * pulse * (0.7 + 0.5 * k));
      mk.ring
        .setVisible(true)
        .setPosition(at.x, at.y)
        .setAlpha(0.35 + 0.5 * k)
        .setScale(BAKED_SCALE * RING_SCALE * (1.5 - 0.5 * k));
    });
  }

  hide(): void {
    for (const mk of this._m) {
      mk.sign.setVisible(false);
      mk.ring.setVisible(false);
    }
  }

  destroy(): void {
    for (const mk of this._m) {
      mk.sign.destroy();
      mk.ring.destroy();
    }
  }
}
