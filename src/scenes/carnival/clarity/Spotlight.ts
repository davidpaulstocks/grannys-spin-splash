/** A soft rim of light behind the creature that would be hit, and the rest a little darker. One baked picture; the dimming is the pictures' own tint, laid after the game has placed them and gone with its next frame. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import type { CarnivalTarget } from '../CarnivalTarget';
import { anyLocked, isLocked } from '../controls/lock/lockRegistry';
import { SPOT } from './clarity.data';
import { putInWorld, takeFromWorld } from './inWorld';
import { RIM_R, rimKey } from './propArt';
import { dimTint, pickLit } from './spotRules';

/** Between the bush and the creatures. */
const DEPTH = 8.95;

export class Spotlight {
  private readonly _rim: Phaser.GameObjects.Image;
  private _id: number | null = null;
  private _kept = 0;
  private _k = 0;
  private _ms = 0;

  constructor(scene: Phaser.Scene) {
    this._rim = scene.add.image(0, 0, rimKey(scene)).setDepth(DEPTH).setTint(SPOT.tint);
    this._rim.setVisible(false);
    putInWorld(this._rim);
  }

  get lit(): number | null {
    return this._id;
  }

  /** `on`: a wave is being played and nothing else has the stage. */
  step(
    dtMs: number,
    on: boolean,
    list: readonly CarnivalTarget[],
    aim: { x: number; y: number },
  ): void {
    this._ms += dtMs;
    const live = list.filter((t) => t.solid && !t.isBoss && t.image.visible);
    const lit = live.map((t) => ({ id: t.id, x: t.x, y: t.y, locked: isLocked(t.id) }));
    // Locked onto something else (balloons, a prize): the light is off, not on a bystander.
    const id =
      on && (!anyLocked() || lit.some((t) => t.locked))
        ? pickLit(lit, aim, this._id, this._kept)
        : null;
    this._kept = id === this._id ? this._kept + dtMs : 0;
    this._id = id;
    const step = dtMs / SPOT.fadeMs;
    this._k = Math.max(0, Math.min(1, this._k + (id === null ? -step : step)));
    const t = live.find((o) => o.id === id);
    this._rim.setVisible(!!t);
    if (t) {
      const breath = 1 + 0.05 * Math.sin((this._ms / SPOT.breathMs) * Math.PI * 2);
      this._rim
        .setPosition(t.x, t.y)
        .setScale(((t.size * SPOT.wide * breath) / (RIM_R * 2)) * BAKED_SCALE)
        .setAlpha(SPOT.alpha * this._k);
    }
    if (this._k <= 0) return;
    const dim = dimTint(this._k);
    // One with a tint of its own (a warning, a sleeper) keeps it.
    for (const o of live) if (o.id !== id && !o.image.isTinted) o.image.setTint(dim);
  }

  destroy(): void {
    takeFromWorld(this._rim);
    this._rim.destroy();
  }
}
