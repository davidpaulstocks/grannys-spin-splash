/**
 * The warning for each missile that can hurt: its own shadow on the play line where it will cross
 * (a pan's shadow for a pan, a hoop's for a hoop), inside a pulsing danger ring with a fat arrow
 * bobbing over it, pointing down at the spot, a dotted path along the curve it will fly, and a smaller arrow at Granny's hands. With
 * hearts on it is Heat Orange and only for the missiles aimed at Granny; with them off it is the
 * old red and for every missile. A harmless missile gets none.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { BOMB_ART } from '../bossBombArt';
import { ART } from '../carnivalArt';
import { HEART_ART } from '../jeopardy/heartArt';
import { linePoint } from './ammoRules';
import type { FlightSpec } from './ammo.types';

/** What the warnings need to know of a missile in the air. */
export interface WarnedMissile {
  readonly on: boolean;
  readonly threat: boolean;
  readonly flight: FlightSpec;
  /** Seconds since it left. */
  readonly t: number;
  readonly x: number;
  readonly y: number;
  /** Its size on screen at scale 1, px. */
  readonly sizePx: number;
}

const DOTS = 6;
const DEPTH = 21;
const PULSE_HZ = 8;
const SIGN_LIFT_PX = 84;
const BOB_HZ = 2.5;
const BOB_PX = 12;
const RING_SCALE = 0.7;
const DOT_SCALE = 0.55;
/** The shadow is the missile's own picture, flattened and inked. */
const SHADOW = { flat: 0.4, alpha: 0.32, alphaGrow: 0.36, from: 0.75, to: 1.2 } as const;

interface Set {
  readonly shadow: Phaser.GameObjects.Image;
  readonly ring: Phaser.GameObjects.Image;
  readonly sign: Phaser.GameObjects.Image;
  readonly hands: Phaser.GameObjects.Image;
  readonly dots: Phaser.GameObjects.Image[];
}

export class AmmoWarnings {
  private readonly _sets: Set[];

  /** `texture` is the missile's picture; `hearts` is whether Granny has hearts to lose (orange) or coins (red). */
  constructor(scene: Phaser.Scene, texture: string, hearts: boolean, sets: number) {
    const colour = hearts ? COLOUR.heatOrange : COLOUR.danger;
    const sign = hearts ? HEART_ART.warn : BOMB_ART.warn;
    const frame = scene.textures.getFrame(texture);
    this._unit = 1 / Math.max(1, Math.max(frame.width, frame.height));
    this._sets = Array.from({ length: sets }, () => ({
      shadow: scene.add
        .image(0, 0, texture)
        .setDepth(DEPTH)
        .setTintFill(COLOUR.ink)
        .setVisible(false),
      ring: scene.add.image(0, 0, ART.ring).setDepth(DEPTH).setTint(colour).setVisible(false),
      sign: scene.add
        .image(0, 0, sign)
        .setDepth(DEPTH + 1)
        .setVisible(false),
      hands: scene.add
        .image(0, 0, sign)
        .setDepth(DEPTH + 1)
        .setVisible(false),
      dots: Array.from({ length: DOTS }, () =>
        scene.add
          .image(0, 0, ART.droplet)
          .setDepth(DEPTH)
          .setTint(colour)
          .setScale(BAKED_SCALE * DOT_SCALE)
          .setVisible(false),
      ),
    }));
  }

  /** One unit of the picture's longest side, so the shadow can be sized in px. */
  private readonly _unit: number;

  /** Shows a warning for each threat in `flying` (the rest are put away); `age` is the fight's clock, s. */
  update(flying: readonly WarnedMissile[], age: number): void {
    const threats = flying.filter((m) => m.on && m.threat);
    this._sets.forEach((set, i) => {
      const m = threats[i];
      if (!m) return this._hide(set);
      const f = m.flight;
      const u = Math.min(1, m.t / f.warnS);
      // It grows louder over the last second and a half of the warning.
      const near = Math.max(0, Math.min(1, 1 - (f.warnS - m.t) / 1.5));
      const pulse = 1 + 0.2 * Math.sin(age * PULSE_HZ * (1 + near) + i);
      const k = 1 + 0.6 * near;
      const size = m.sizePx * (SHADOW.from + (SHADOW.to - SHADOW.from) * near);
      set.shadow
        .setVisible(true)
        .setPosition(f.entry.x, f.entry.y - 4)
        .setScale(size * this._unit, size * this._unit * SHADOW.flat)
        .setAlpha(SHADOW.alpha + SHADOW.alphaGrow * near);
      set.ring
        .setVisible(true)
        .setPosition(f.entry.x, f.entry.y - 4)
        .setAlpha(0.4 + 0.5 * near)
        .setScale(BAKED_SCALE * RING_SCALE * (1.5 - 0.4 * near), BAKED_SCALE * RING_SCALE * 0.6);
      // The arrow bobs down at the spot (never faster than 3 a second) and grows as it nears.
      const bob = Math.abs(Math.sin(age * BOB_HZ * Math.PI + i)) * BOB_PX;
      set.sign
        .setVisible(true)
        .setPosition(f.entry.x, f.entry.y - SIGN_LIFT_PX + bob)
        .setAlpha(0.7 + 0.3 * near)
        .setScale(BAKED_SCALE * k);
      set.hands
        .setVisible(f.aimed)
        .setPosition(f.to.x, f.to.y - 44 + bob * 0.6)
        .setAlpha(0.45 + 0.55 * near)
        .setScale(BAKED_SCALE * 0.75 * (0.9 + 0.1 * pulse));
      set.dots.forEach((d, j) => {
        // The dots lie along the rest of its curve; none once it is through the line.
        const q = u + ((j + 1) / (DOTS + 1)) * (1 - u);
        const p = linePoint(f, q);
        d.setVisible(u < 1)
          .setPosition(p.x, p.y)
          .setAlpha(0.85);
      });
    });
  }

  private _hide(set: Set): void {
    set.shadow.setVisible(false);
    set.ring.setVisible(false);
    set.sign.setVisible(false);
    set.hands.setVisible(false);
    for (const d of set.dots) d.setVisible(false);
  }

  hide(): void {
    for (const s of this._sets) this._hide(s);
  }

  destroy(): void {
    for (const s of this._sets) {
      s.shadow.destroy();
      s.ring.destroy();
      s.sign.destroy();
      s.hands.destroy();
      for (const d of s.dots) d.destroy();
    }
  }
}
