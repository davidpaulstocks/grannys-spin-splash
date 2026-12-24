/**
 * The bombs that bounce off the boss's shield, shown flying off stage (`shieldRules.ricochet`). A small
 * pool of plain images wearing the bomb's own picture: they spin, shrink a little and fade as they
 * leave. They are pictures only, never bolts: nothing tests them against creatures, minions or Granny.
 */

import type Phaser from 'phaser';

import { GUARD_ART } from './guardArt';
import { ricochetAt } from './shieldRules';

const POOL = 6;
const DEPTH = 15;
/** Turns a second, and how much smaller it is when it leaves. */
const SPIN = 14;
const SHRINK = 0.35;

interface Piece {
  img: Phaser.GameObjects.Image;
  t: number;
  life: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  scale: number;
}

/** What the bomb looked like as it struck. */
export interface BombLook {
  readonly key: string;
  readonly frame: string | number;
  readonly scale: number;
  readonly tint: number;
}

export class ShieldRicochet {
  private readonly _pieces: Piece[];

  constructor(scene: Phaser.Scene) {
    this._pieces = Array.from({ length: POOL }, () => ({
      img: scene.add.image(0, 0, GUARD_ART.clang).setDepth(DEPTH).setVisible(false),
      t: 0,
      life: 0,
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      scale: 1,
    }));
  }

  /** A bomb looking like `look` leaves (x, y) along (dx, dy) and is off stage after `flyS` seconds. */
  launch(look: BombLook, x: number, y: number, dx: number, dy: number, flyS: number): void {
    const p = this._pieces.find((q) => q.life <= 0) ?? this._pieces[0];
    if (!p) return;
    Object.assign(p, { t: 0, life: flyS, x, y, dx, dy, scale: look.scale });
    p.img.setTexture(look.key, look.frame).setTint(look.tint).setVisible(true).setAlpha(1);
    this._place(p);
  }

  /** Per frame, world seconds. */
  update(dt: number): void {
    for (const p of this._pieces) {
      if (p.life <= 0) continue;
      p.t += dt;
      if (p.t >= p.life) {
        p.life = 0;
        p.img.setVisible(false);
        continue;
      }
      this._place(p);
    }
  }

  private _place(p: Piece): void {
    const q = ricochetAt(p.x, p.y, p.dx, p.dy, p.t);
    const k = p.t / Math.max(0.01, p.life);
    p.img
      .setPosition(q.x, q.y)
      .setRotation(p.t * SPIN * Math.sign(p.dx || 1))
      .setScale(p.scale * (1 - SHRINK * k))
      .setAlpha(k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3);
  }

  destroy(): void {
    for (const p of this._pieces) p.img.destroy();
  }
}
