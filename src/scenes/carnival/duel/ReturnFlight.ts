/** The thing on its way back into his face: the same picture, spinning, on a gold streak that is twice as thick after a perfect return (package D1). */

import type Phaser from 'phaser';

import type { FlightSpec, Pt } from '../ammo/ammo.types';
import { BAKED_SCALE, bakeGraphicsRect } from '../../../utils/bake';
import { RETURN_FEEL } from './duel.data';
import { FLY_BACK, GOLD } from './return.data';
import type { GoldRim } from './goldRim';
import { backAt, squashAt } from './returnRules';

const STREAK = 'duel_streak';
/** How far along its way back its direction is read, 0 to 1. */
const SQUASH_LOOK = 0.1;
const HALF = { w: 100, h: 20 } as const;

/** A tapering streak pointing right: wide at its head, nothing at its tail, bright down the middle. */
function bakeStreak(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, STREAK, HALF.w, HALF.h, (g) => {
    for (const [h, tint, a] of [
      [HALF.h, GOLD.tint, 0.5],
      [HALF.h * 0.62, GOLD.tint, 1],
      [HALF.h * 0.26, GOLD.bright, 1],
    ] as const)
      g.fillStyle(tint, a).fillTriangle(-HALF.w, 0, HALF.w, -h, HALF.w, h);
  });
}

export interface BackAsk {
  readonly flight: FlightSpec;
  /** How long it had flown when it was hit, s. */
  readonly t: number;
  readonly ms: number;
  readonly perfect: boolean;
  /** Its size when it was hit, px, its turn, and whether it was mirrored. */
  readonly sizePx: number;
  readonly rot: number;
  readonly flip: boolean;
}

export class ReturnFlight {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _streak: Phaser.GameObjects.Image;
  private readonly _unit: number;
  private _now: BackAsk | null = null;
  private _ms = 0;

  constructor(
    scene: Phaser.Scene,
    texture: string,
    private readonly _rim: GoldRim,
    /** Where his face is now. */
    private readonly _face: () => Pt,
  ) {
    bakeStreak(scene);
    const f = scene.textures.getFrame(texture);
    this._unit = 1 / Math.max(1, f.width, f.height);
    this._streak = scene.add.image(0, 0, STREAK).setOrigin(1, 0.5).setVisible(false);
    this._img = scene.add.image(0, 0, texture).setVisible(false);
  }

  get on(): boolean {
    return this._now !== null;
  }

  start(a: BackAsk): void {
    this._now = a;
    this._ms = 0;
    this._draw();
  }

  /** One frame; it stays on his face until the duel says it has struck (`stop`). */
  update(dt: number): void {
    if (!this._now) return;
    this._ms += dt * 1000;
    this._draw();
  }

  stop(): void {
    this._now = null;
    this._img.setVisible(false);
    this._streak.setVisible(false);
    this._rim.hide();
  }

  private _draw(): void {
    const a = this._now;
    if (!a) return;
    const k = Math.min(1, this._ms / a.ms);
    const face = this._face();
    const at = backAt(a.flight, a.t, k, face);
    const tail = backAt(a.flight, a.t, Math.max(0, k - FLY_BACK.streakShare), face);
    const size = a.sizePx * (1 + (FLY_BACK.endScale - 1) * k);
    const scale = size * this._unit;
    // It is squashed flat on the bomb, its face across the way it will go, then springs round and is off.
    const flat = squashAt(this._ms);
    const next = backAt(a.flight, a.t, SQUASH_LOOK, face);
    const from = backAt(a.flight, a.t, 0, face);
    const across = Math.atan2(next.y - from.y, next.x - from.x) + Math.PI / 2;
    const rotation = across - (FLY_BACK.spinPerS * this._ms) / 1000;
    const { depth } = FLY_BACK;
    this._img
      .setVisible(true)
      .setPosition(at.x, at.y)
      .setScale(
        scale * (1 + FLY_BACK.squash.wide * flat),
        scale * (1 - FLY_BACK.squash.flat * flat),
      )
      .setRotation(rotation)
      .setFlipX(a.flip)
      .setDepth(depth);
    if (flat > 0) this._rim.hide();
    else this._rim.show({ ...at, rotation, flipX: a.flip, scale, depth: depth - 0.1 });
    const wide = size * FLY_BACK.streakWidth * (a.perfect ? RETURN_FEEL.perfectStreak : 1);
    this._streak
      .setVisible(k > 0)
      .setPosition(at.x, at.y)
      .setRotation(Math.atan2(at.y - tail.y, at.x - tail.x))
      .setScale(
        (BAKED_SCALE * Math.hypot(at.x - tail.x, at.y - tail.y)) / (HALF.w * 2),
        (BAKED_SCALE * wide) / (HALF.h * 2),
      )
      .setAlpha(FLY_BACK.streakAlpha)
      .setDepth(depth - 0.2);
  }

  destroy(): void {
    this._img.destroy();
    this._streak.destroy();
  }
}
