/**
 * The big moments' particles: one fixed pool of pictures (coins, shards, trail dots, sparks) that
 * move by their own velocity and gravity each frame, with no tweens and no Graphics. A particle
 * may also carry its own picture (a cage fragment); that one is destroyed when it dies and does
 * not count toward the pool's cap. When the pool is full the oldest particle is reused.
 */

import Phaser from 'phaser';

import { spinIndex } from '../../../ui/coinSpinRules';
import { BAKED_SCALE } from '../../../utils/bake';

/** What to launch. Speeds are px a second, gravity px a second squared, spin degrees a second. */
export interface ParticleSpec {
  readonly texture: string;
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly gravity?: number;
  readonly spin?: number;
  readonly angle?: number;
  readonly lifeMs: number;
  /** In units of the baked picture's own size (1 = as drawn). */
  readonly scale0?: number;
  readonly scale1?: number;
  readonly alpha0?: number;
  readonly alpha1?: number;
  /** Spin frames (a painted coin's): the picture changes with its age instead of turning. */
  readonly frames?: readonly string[] | undefined;
  readonly tint?: number;
  readonly add?: boolean;
  /** A picture of its own (not from the pool); destroyed when it dies. */
  readonly image?: Phaser.GameObjects.Image;
}

interface Live {
  image: Phaser.GameObjects.Image;
  spec: ParticleSpec;
  vx: number;
  vy: number;
  age: number;
  own: boolean;
  frame: number;
}

export class ClimaxParticles {
  private readonly _free: Phaser.GameObjects.Image[] = [];
  private readonly _live: Live[] = [];
  private _made = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _cap: number,
    private readonly _depth: number,
  ) {}

  /** How many are moving now. */
  get live(): number {
    return this._live.length;
  }

  /** How many pool pictures have ever been made (never over the cap). */
  get made(): number {
    return this._made;
  }

  /** Launches a particle. */
  emit(spec: ParticleSpec): void {
    const own = spec.image !== undefined;
    let image = spec.image ?? this._free.pop();
    if (!image) {
      if (this._made < this._cap) {
        this._made += 1;
        image = this._scene.add.image(0, 0, spec.texture);
      } else {
        const oldest = this._live.findIndex((l) => !l.own);
        if (oldest < 0) return;
        const [gone] = this._live.splice(oldest, 1);
        image = gone?.image;
        if (!image) return;
      }
    }
    if (!own) image.setTexture(spec.frames?.[0] ?? spec.texture);
    image
      .setVisible(true)
      .setActive(true)
      .setDepth(this._depth)
      .setPosition(spec.x, spec.y)
      .setAngle(spec.angle ?? 0)
      .setAlpha(spec.alpha0 ?? 1)
      .setBlendMode(spec.add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    if (spec.tint !== undefined) image.setTint(spec.tint);
    else image.clearTint();
    if (!own) image.setScale(BAKED_SCALE * (spec.scale0 ?? 1));
    this._live.push({ image, spec, vx: spec.vx, vy: spec.vy, age: 0, own, frame: 0 });
  }

  /** Moves everything on by `deltaMs`; a particle past its life goes back to the pool (or is destroyed). */
  update(deltaMs: number): void {
    const dt = deltaMs / 1000;
    for (let i = this._live.length - 1; i >= 0; i--) {
      const p = this._live[i];
      if (!p) continue;
      p.age += deltaMs;
      const k = Math.min(1, p.age / p.spec.lifeMs);
      if (k >= 1) {
        this._live.splice(i, 1);
        this._retire(p);
        continue;
      }
      p.vy += (p.spec.gravity ?? 0) * dt;
      const image = p.image;
      image.x += p.vx * dt;
      image.y += p.vy * dt;
      image.angle += (p.spec.spin ?? 0) * dt;
      image.setAlpha((p.spec.alpha0 ?? 1) + ((p.spec.alpha1 ?? 0) - (p.spec.alpha0 ?? 1)) * k * k);
      const frames = p.spec.frames;
      if (frames) {
        const at = spinIndex(p.age);
        const key = frames[at];
        if (key && at !== p.frame) {
          p.frame = at;
          image.setTexture(key);
        }
      }
      if (!p.own) {
        const s0 = p.spec.scale0 ?? 1;
        image.setScale(BAKED_SCALE * (s0 + ((p.spec.scale1 ?? s0) - s0) * k));
      }
    }
  }

  /** Everything gone at once. */
  clear(): void {
    for (const p of this._live) this._retire(p);
    this._live.length = 0;
  }

  /** Puts the pool's pictures away (the scene's own shutdown destroys them). */
  destroy(): void {
    this.clear();
    for (const image of this._free) image.destroy();
    this._free.length = 0;
  }

  private _retire(p: Live): void {
    if (p.own) {
      p.image.destroy();
      return;
    }
    p.image.setVisible(false).setActive(false);
    this._free.push(p.image);
  }
}
