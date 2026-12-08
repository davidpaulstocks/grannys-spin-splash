/** What a Dry-ling shows and sounds when water or a tap lands on it: the blaster's impact and a sound by material (at most one sound each 120 ms). */

import type Phaser from 'phaser';

import { waterSound } from '../../audio/WaterSound';
import { DRYLING_MATERIAL, type SmallDrylingKind } from '../../entities/dryling/dryling.data';
import type { GunDef } from '../../entities/gun/gun.types';
import { spawnImpact } from '../../entities/waterParticle/projectiles/impacts';
import { view } from '../../utils/view';

/** A hit's sound is made at most this often, ms. */
const SOUND_GAP_MS = 120;
const BASE_STRENGTH = 0.6;

export class DrylingHitFx {
  private _soundAt = -Infinity;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _gun: GunDef,
  ) {}

  /** A hit on a Dry-ling of `kind` at (x, y). */
  at(kind: SmallDrylingKind | 'boss', x: number, y: number): void {
    spawnImpact(this._scene, x, y, this._gun);
    const now = this._scene.time.now;
    if (now - this._soundAt < SOUND_GAP_MS) return;
    this._soundAt = now;
    const pan = ((x - view.left) / (view.right - view.left)) * 2 - 1;
    waterSound.impact(DRYLING_MATERIAL[kind], pan, BASE_STRENGTH);
  }
}
