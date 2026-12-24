/**
 * A roller on screen (the `pay` arm; rules in `roller.ts`): at its touchdown it starts to roll (it
 * lives on); while it rolls it leaves a few wet patches (none on a slow phone: nothing is left behind);
 * where it stops it splashes small and thumps. The bowling itself is the fire's own: a rolling bolt
 * passes through everything within its widened reach.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { lightFx } from '../../../../systems/lightFx';
import { BAKED_SCALE } from '../../../../utils/bake';
import { BOLT_RADIUS } from '../../carnival.data';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { WATER_ART } from '../../water/waterTextures';
import type { SplashAt } from './ClusterFx';
import { ROLLER } from './payload.data';
import { startRoll } from './roller';

const DEPTH = 28;
const PATCH_HALF_PX = 50;
/** A patch is this share of the ball's rolling width, and grows to it this fast, s. */
const PATCH_SIZE = 0.7;
const PATCH_GROW_S = 0.12;
const SHAKE_MS = 110;
const SHAKE_PER_UNIT = 0.0008;

interface Patch {
  img: Phaser.GameObjects.Image;
  t: number;
  scale: number;
}

interface Rolling {
  b: Bolt;
  x: number;
  y: number;
  acc: number;
  tint: number;
  half: number;
}

export class RollerFx {
  private readonly _patches: Patch[];
  private readonly _rolling: Rolling[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _splash: SplashAt,
  ) {
    this._patches = LOW_POWER
      ? []
      : Array.from({ length: ROLLER.patches }, () => ({
          img: _scene.add.image(0, 0, WATER_ART.puddle).setDepth(DEPTH).setVisible(false),
          t: 0,
          scale: 1,
        }));
  }

  /**
   * Roller `b` has landed at (x, y). At its touchdown it starts to roll and lives on (true); a thing
   * bowled mid-roll leaves it rolling; where its roll ends it splashes small and thumps (false: done).
   */
  landed(b: Bolt, x: number, y: number, things: readonly Hittable[], tint: number): boolean {
    const r = b.roll;
    if (!r) return false;
    if (r.air) {
      startRoll(b);
      const half = BOLT_RADIUS * b.size * ROLLER.widthMul;
      this._rolling.push({ b, x, y, acc: 0, tint, half });
      return true;
    }
    if (b.left > 0.5) return true;
    this._splash(b, x, y, things, tint, r.endSplash, true);
    if (r.endShake > 0 && !lightFx())
      this._scene.cameras.main.shake(SHAKE_MS, r.endShake * SHAKE_PER_UNIT);
    b.roll = null;
    return false;
  }

  /** One frame: rolling balls leave wet patches, patches fade. `dt` seconds. */
  update(dt: number): void {
    for (let i = this._rolling.length - 1; i >= 0; i--) {
      const r = this._rolling[i] as Rolling;
      if (!r.b.alive || !r.b.roll || r.b.roll.air) {
        this._rolling.splice(i, 1);
        continue;
      }
      r.acc += Math.hypot(r.b.x - r.x, r.b.y - r.y);
      r.x = r.b.x;
      r.y = r.b.y;
      if (r.acc < ROLLER.patchGapPx) continue;
      r.acc = 0;
      this._patch(r.x, r.y, r.tint, r.half);
    }
    for (const p of this._patches) {
      if (p.t <= 0) continue;
      p.t -= dt;
      const age = ROLLER.patchLifeS - p.t;
      p.img
        .setScale(p.scale * Math.min(1, age / PATCH_GROW_S) * BAKED_SCALE)
        .setAlpha(ROLLER.patchAlpha * Math.max(0, p.t / ROLLER.patchLifeS))
        .setVisible(p.t > 0);
    }
  }

  private _patch(x: number, y: number, tint: number, half: number): void {
    const p = this._patches.find((q) => q.t <= 0);
    if (!p) return;
    p.t = ROLLER.patchLifeS;
    p.scale = (half * PATCH_SIZE) / PATCH_HALF_PX;
    p.img.setPosition(x, y).setTint(tint).setVisible(true);
  }

  clear(): void {
    this._rolling.length = 0;
    for (const p of this._patches) {
      p.t = 0;
      p.img.setVisible(false);
    }
  }

  destroy(): void {
    for (const p of this._patches) p.img.destroy();
  }
}
